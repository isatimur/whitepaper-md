# Introduction

Open-source libraries hold up a great deal of modern software, and many are kept alive by one or two unpaid maintainers [@commons22]. This paper proposes a simple tool, the maintainer's ledger, for making that hidden work visible. We describe the ledger, test it on a fictional library, and discuss what it can and cannot show.

We make three claims. First, maintenance work is mostly invisible in the usual project metrics. Second, a small ledger can surface it. Third, the ledger helps a project decide when to ask for help.[^scope]

## Related work

Earlier studies count commits and stars [@commons22]. Others interview maintainers about burnout [@burnout24]. Our contribution sits between the two: a record light enough to keep up, and detailed enough to guide a decision.

# Method

The ledger records one line for each unit of maintenance work. Each line has a date, a kind of work, and a time estimate in hours. A minimal entry looks like this:

```json
{
  "date": "2027-02-14",
  "kind": "triage",
  "hours": 1.5,
  "note": "Sorted the new issues"
}
```

We tested the ledger on Larkspur, a fictional parsing library with two maintainers. Over twelve weeks they kept the ledger and we compared it with the commit log. All numbers are sample data.

## Kinds of work

We used five kinds, listed in [[tbl-kinds]].

Table: Kinds of maintenance work in the ledger, sample data {#tbl-kinds}

| Kind | Example | Share of hours |
|:--|:--|--:|
| Triage | Sorting issues and questions | 31% |
| Review | Reading other people's changes | 27% |
| Release | Tagging, notes, packaging | 14% |
| Support | Answering users | 18% |
| Code | Writing new features and fixes | 10% |

# Results

Writing code was one tenth of the maintainers' time. Commits would have shown only that tenth. [[fig-hours]] shows how the hours moved over the twelve weeks.

```chart
{
  "type": "stacked",
  "id": "fig-hours",
  "caption": "Weekly maintainer hours by kind of work, sample data",
  "unit": "hours",
  "labels": ["W1", "W2", "W3", "W4", "W5", "W6"],
  "series": [
    { "name": "Triage", "values": [6, 7, 9, 8, 7, 6] },
    { "name": "Review", "values": [5, 6, 6, 8, 7, 5] },
    { "name": "Support", "values": [3, 4, 5, 4, 3, 4] },
    { "name": "Code", "values": [2, 1, 2, 3, 2, 1] }
  ],
  "source": "Sample data for illustration. Weeks 7 to 12 are omitted."
}
```

In week four the maintainers spent 23 hours on a quiet release. The commit log showed three small changes.

> [!KEY] Main finding
> The visible work, code, was the smallest part of the job. A project that counts only commits will undercount its maintainers.

## Limits

The ledger relies on honest estimates. It does not capture work that maintainers do not record, and it cannot tell a healthy week from a tired one.[^care]

# Discussion

A ledger is not a fix. It is a way to start a conversation: with users, with employers who depend on the library, and with the maintainers themselves. We suggest three uses.

1. Share the ledger with sponsors, so that funding follows the real work.
2. Use it to spot overload early, before a maintainer steps back.
3. Review it each quarter, and drop kinds of work that no one needs.

# Conclusion

Open-source work is real work, and it deserves a record. The maintainer's ledger is small enough to keep and clear enough to share. Future work should test it on more than one fictional library.

[^scope]: Larkspur is invented for this paper. Nothing here describes a real project or real maintainers.
[^care]: Maintainer well-being needs more than a ledger. We treat the ledger as one input among several.
