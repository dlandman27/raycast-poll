import { useState, useEffect } from "react";
import { List, ActionPanel, Action, showToast, Toast, Icon, Detail, Color, getPreferenceValues } from "@raycast/api";
import { supabase, Poll } from "./lib/supabase";

interface PollWithResults extends Poll {
  counts: number[];
}

// Helper to create a visual progress bar
function createProgressBar(percentage: number, width: number = 20): string {
  const filled = Math.round((percentage / 100) * width);
  const empty = width - filled;
  return "█".repeat(filled) + "░".repeat(empty);
}

// Helper to get emoji for option index
function getOptionEmoji(index: number): string {
  const emojis = ["🔵", "🟢", "🟡", "🟠", "🔴", "🟣", "⚪", "⚫"];
  return emojis[index % emojis.length];
}

export default function PreviousPollsCommand() {
  const [polls, setPolls] = useState<PollWithResults[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPoll, setSelectedPoll] = useState<PollWithResults | null>(null);
  
  const preferences = getPreferenceValues<{ maxPolls?: string }>();
  const maxPolls = preferences.maxPolls ? parseInt(preferences.maxPolls, 10) || 50 : 50;

  useEffect(() => {
    loadPreviousPolls();
  }, []);

  async function loadPreviousPolls() {
    try {
      setLoading(true);

      // Get current date in ET timezone
      const { data: etDate, error: dateError } = await supabase.rpc("get_et_date");

      if (dateError) {
        throw new Error(`Failed to get ET date: ${dateError.message}`);
      }

      const todayEt = etDate as string;

      // Fetch all polls before today (in ET)
      const { data: pollsData, error: pollsError } = await supabase
        .from("polls")
        .select("*")
        .lt("poll_date", todayEt)
        .order("poll_date", { ascending: false })
        .limit(maxPolls);

      if (pollsError) throw pollsError;

      // Fetch vote counts for each poll
      const pollsWithResults = await Promise.all(
        (pollsData || []).map(async (poll) => {
          // Parse options JSON if it's a string
          const options = typeof poll.options === "string" ? JSON.parse(poll.options) : poll.options;

          // Fetch all votes for this poll
          const { data: votes, error: votesError } = await supabase
            .from("votes")
            .select("option_index")
            .eq("poll_date", poll.poll_date);

          if (votesError) throw votesError;

          // Aggregate vote counts by option_index
          const counts = new Array(options.length).fill(0);
          if (votes) {
            for (const vote of votes) {
              if (vote.option_index >= 0 && vote.option_index < options.length) {
                counts[vote.option_index]++;
              }
            }
          }

          return {
            ...poll,
            options: options,
            counts: counts,
          };
        })
      );

      setPolls(pollsWithResults);
    } catch (error) {
      console.error("Error loading previous polls:", error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Error loading polls",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(dateString + "T00:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  if (selectedPoll) {
    const totalVotes = selectedPoll.counts.reduce((sum, count) => sum + count, 0);
    const sortedOptions = selectedPoll.options
      .map((option, index) => ({
        option,
        index,
        count: selectedPoll.counts[index] || 0,
        percentage: totalVotes > 0 ? (selectedPoll.counts[index] || 0) / totalVotes : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const markdown = `
# 📊 ${selectedPoll.question}

**Date:** ${formatDate(selectedPoll.poll_date)}

## Results

${sortedOptions
  .map(({ option, index, count, percentage }, rank) => {
    const percentageNum = (percentage * 100).toFixed(1);
    const progressBar = createProgressBar(parseFloat(percentageNum));
    const emoji = getOptionEmoji(index);
    const rankEmoji = rank === 0 ? "🥇" : rank === 1 ? "🥈" : rank === 2 ? "🥉" : "";

    return `### ${rankEmoji} ${emoji} ${option}
${progressBar} **${percentageNum}%** • ${count} ${count === 1 ? "vote" : "votes"}`;
  })
  .join("\n\n")}

---

**Total Votes:** ${totalVotes} ${totalVotes === 1 ? "person" : "people"}
`;

    return (
      <Detail
        markdown={markdown}
        actions={
          <ActionPanel>
            <Action
              title="Back to List"
              icon={Icon.ArrowLeft}
              onAction={() => setSelectedPoll(null)}
            />
          </ActionPanel>
        }
      />
    );
  }

  if (loading) {
    return <List isLoading={true} />;
  }

  if (polls.length === 0) {
    return (
      <List>
        <List.EmptyView
          icon={Icon.Clock}
          title="No Previous Polls"
          description="There are no previous polls to display."
        />
      </List>
    );
  }

  return (
    <List>
      <List.Section title="📅 Previous Polls">
        {polls.map((poll) => {
          const totalVotes = poll.counts.reduce((sum, count) => sum + count, 0);
          const topIndex = poll.counts.indexOf(Math.max(...poll.counts));
          const topOption = topIndex >= 0 ? poll.options[topIndex] : "N/A";
          const topCount = topIndex >= 0 ? poll.counts[topIndex] : 0;
          const topPercentage =
            totalVotes > 0 ? ((topCount / totalVotes) * 100).toFixed(1) : "0";

          return (
            <List.Item
              key={poll.poll_date}
              title={poll.question}
              subtitle={`${formatDate(poll.poll_date)} • ${totalVotes} ${totalVotes === 1 ? "vote" : "votes"}`}
              icon={Icon.QuestionMark}
              accessories={[
                { text: `🥇 ${topOption}` },
                { text: `${topPercentage}%` },
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title="View Full Results"
                    icon={Icon.Eye}
                    onAction={() => setSelectedPoll(poll)}
                  />
                </ActionPanel>
              }
            />
          );
        })}
      </List.Section>
    </List>
  );
}
