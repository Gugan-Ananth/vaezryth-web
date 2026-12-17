# Insights dashboard

[Plan](README.md) · [API mapping](api-stubs.md)

Log is the first history screen. Later, enable **Insights** from Settings and open it from the drawer. Keep Home focused on the next task. Load charts only when requested.

## One range, three questions

Use inclusive local start dates. Offer a week, a month or custom dates. Display the selected dates and zone convention. For guests aggregate all matching ended records in IndexedDB. For linked history use `GET /api/v1/insights?from=2026-12-01&to=2026-12-31`. Show pending local edits explicitly and refresh after acknowledgment. Never add local and remote totals together.

| Question | Display | Drill-down |
| --- | --- | --- |
| How much time did I record? | Format recordedMs as hours and minutes after summing. | Log for the full range |
| Which tasks took that time? | Horizontal bars from byTask, keyed by taskId. Resolve titles from the task index. | Same range plus taskId |
| How often did I sit down? | Daily session counts from byDay. Label the axis “Sittings”. | Log with from and to set to that day |

The daily series counts sittings. Daily hours would require aggregating all matching Log pages. Avoid using one page as a total. Keep identical titles separate by ID. Provide a keyboard-accessible table equivalent and text labels. Use optional ECharts modules for bars only.

## Worked example

A sitting starts at 23:50 and ends at 00:10 in Asia/Kolkata. A correction changes the end to 00:08. With no breaks, the start day gains one sitting and 1,080,000 ms. The next day gains zero. The task bar and headline both read 18 minutes. Replaying the correction changes nothing.

Show “No recorded sittings in this range” with a date picker for empty results. During a failed refresh label retained data with its previous range. Ignore late responses after a filter change. Invalidate both old and new days after a correction. Remove chart listeners and dispose the chart on exit.
