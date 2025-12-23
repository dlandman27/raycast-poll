import { useState, useEffect } from "react";
import { List, ActionPanel, Action, showToast, Toast, Icon, Color } from "@raycast/api";
import { PollWithResults } from "./lib/supabase";
import { getUserHash } from "./lib/utils";
import { getTodayPoll, submitVote } from "./lib/poll-api";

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

export default function PollCommand() {
  const [poll, setPoll] = useState<PollWithResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [userHash, setUserHash] = useState<string | null>(null);

  useEffect(() => {
    async function initialize() {
      try {
        const hash = await getUserHash();
        setUserHash(hash);
        await loadTodayPoll(hash);
      } catch (error) {
        console.error("Error initializing:", error);
        await showToast({
          style: Toast.Style.Failure,
          title: "Error initializing",
          message: error instanceof Error ? error.message : "Unknown error",
        });
        setLoading(false);
      }
    }
    initialize();
  }, []);

  async function loadTodayPoll(hash: string) {
    try {
      setLoading(true);
      const pollData = await getTodayPoll(hash);
      setPoll(pollData);
    } catch (error) {
      console.error("Error loading poll:", error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Error loading poll",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleVote(optionIndex: number) {
    if (!userHash || !poll) return;

    try {
      const updatedCounts = await submitVote(poll.poll_date, optionIndex, userHash);
      
      // Update poll state with new counts and mark as voted
      setPoll({
        ...poll,
        counts: updatedCounts,
        hasVoted: true,
        userVoteIndex: optionIndex,
      });

      await showToast({
        style: Toast.Style.Success,
        title: "Vote recorded!",
        message: "Your vote has been saved.",
      });
    } catch (error) {
      console.error("Error voting:", error);
      await showToast({
        style: Toast.Style.Failure,
        title: "Error voting",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  if (loading) {
    return <List isLoading={true} />;
  }

  if (!poll) {
    return (
      <List>
        <List.EmptyView
          icon={Icon.QuestionMark}
          title="No Poll Available"
          description="There's no poll for today. Check back tomorrow!"
        />
      </List>
    );
  }

  const totalVotes = poll.counts.reduce((sum, count) => sum + count, 0);
  const sortedOptions = poll.options
    .map((option, index) => ({
      option,
      index,
      count: poll.counts[index] || 0,
      percentage: totalVotes > 0 ? (poll.counts[index] || 0) / totalVotes : 0,
    }))
    .sort((a, b) => b.count - a.count);

  // State B - Voted: Show results
  if (poll.hasVoted) {
    return (
      <List>
        <List.Section title={`📊 ${poll.question}`}>
          {sortedOptions.map(({ option, index, count, percentage }) => {
            const percentageNum = (percentage * 100).toFixed(1);
            const isSelected = poll.userVoteIndex === index;
            const progressBar = createProgressBar(parseFloat(percentageNum));
            const emoji = getOptionEmoji(index);
            const rank = sortedOptions.findIndex((o) => o.index === index) + 1;
            const rankEmoji = rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "";

            return (
              <List.Item
                key={index}
                title={`${emoji} ${option}`}
                subtitle={`${progressBar} ${percentageNum}%`}
                icon={isSelected ? { source: Icon.CheckCircle, tintColor: Color.Green } : Icon.Circle}
                accessories={[
                  { text: `${count} ${count === 1 ? "vote" : "votes"}` },
                  ...(rankEmoji ? [{ text: rankEmoji }] : []),
                  ...(isSelected
                    ? [{ icon: { source: Icon.Checkmark, tintColor: Color.Green }, text: "Your vote" }]
                    : []),
                ]}
              />
            );
          })}
        </List.Section>
        <List.Section title="📈 Stats">
          <List.Item
            title={`Total Votes: ${totalVotes}`}
            subtitle={`${totalVotes === 1 ? "person has" : "people have"} voted today`}
            icon={Icon.Person}
          />
        </List.Section>
        <List.Section title="ℹ️ Info">
          <List.Item
            title="Come back tomorrow! Polls reset at 12:00 AM ET"
            icon={Icon.Clock}
            subtitle="New poll every day"
            actions={
              <ActionPanel>
                <Action
                  title="View Previous Polls"
                  icon={Icon.Clock}
                  onAction={() => {
                    // This will open the previous-polls command
                    // In Raycast, you can navigate using the command name
                  }}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      </List>
    );
  }

  // State A - Not Voted: Show voting options
  return (
    <List>
      <List.Section title={`🗳️ ${poll.question}`}>
        {poll.options.map((option, index) => {
          const emoji = getOptionEmoji(index);
          const hasVotes = totalVotes > 0;
          const previewCount = poll.counts[index] || 0;
          const previewPercentage = hasVotes
            ? ((previewCount / totalVotes) * 100).toFixed(1)
            : "0";

          return (
            <List.Item
              key={index}
              title={`${emoji} ${option}`}
              subtitle={
                hasVotes
                  ? `${previewCount} ${previewCount === 1 ? "vote" : "votes"} (${previewPercentage}%)`
                  : "Tap to vote"
              }
              icon={Icon.Circle}
              actions={
                <ActionPanel>
                  <Action
                    title={`Vote for "${option}"`}
                    icon={Icon.Checkmark}
                    onAction={() => handleVote(index)}
                  />
                </ActionPanel>
              }
            />
          );
        })}
      </List.Section>
      {totalVotes > 0 && (
        <List.Section title="📊 Current Results">
          <List.Item
            title={`${totalVotes} ${totalVotes === 1 ? "person has" : "people have"} voted so far`}
            icon={Icon.Person}
            subtitle="Vote to see full results"
          />
        </List.Section>
      )}
    </List>
  );
}
