---
name: chart-style
description: Visual style guide for all charts and plots — colors, fonts, layout rules
---

# Chart Style Guide

All charts must follow this style for visual consistency.

## Colors

Use this palette in order:

```python
COLORS = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"]
```

- Primary metric: `#4F46E5` (indigo)
- Secondary metric: `#10B981` (emerald)
- Accent/highlight: `#F59E0B` (amber)
- Negative/alert: `#EF4444` (red)

## Layout

```python
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(10, 6))
fig.patch.set_facecolor("#0F172A")
ax.set_facecolor("#0F172A")

# Axis styling
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.spines["left"].set_color("#475569")
ax.spines["bottom"].set_color("#475569")
ax.tick_params(colors="#94A3B8")
ax.xaxis.label.set_color("#94A3B8")
ax.yaxis.label.set_color("#94A3B8")
ax.title.set_color("#F8FAFC")
```

## Typography

- Title: 16pt, bold, color `#F8FAFC`
- Axis labels: 11pt, color `#94A3B8`
- Tick labels: 10pt, color `#94A3B8`
- Legend: 10pt, frameon=False, labelcolor `#94A3B8`

## Rules

- Always use dark background (`#0F172A`)
- Remove top and right spines
- Add subtle gridlines: `ax.grid(axis="y", color="#1E293B", linewidth=0.5)`
- Bar charts: use `width=0.6`, rounded edges if possible
- Line charts: `linewidth=2.5`, with small markers (`markersize=6`)
- Always include a title and axis labels
- Save at `dpi=150` with `bbox_inches="tight"`
