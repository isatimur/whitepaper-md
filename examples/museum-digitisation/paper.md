# Why digitise

The Alder Row Museum holds 6,200 objects. Fewer than a tenth can be on display at one time. The rest sit in boxes, and most visitors never see them. This paper sets out a practical plan to photograph, describe and share the collection online with a very small team.

> [!PULL]
> A collection no one can see is a collection no one can love.

## What we have

Table: The collection by kind of object, sample data {#tbl-collection}

| Kind | Objects | Condition notes |
|:--|--:|:--|
| Photographs and prints | 2,400 | Some faded |
| Tools and trade items | 1,900 | Stable |
| Textiles | 700 | Fragile |
| Letters and documents | 1,200 | Mixed |

All numbers are sample data. The museum is fictional.

# The workflow

We propose a four-step workflow that one volunteer and one curator can run at a bench.

1. **Photograph.** Place the object on a grey card under two lamps. Shoot from above.
2. **Name.** Give each file the object's number, such as `AR-0412-a.tif`.
3. **Describe.** Write a short record in plain language. Add the date, place and material.
4. **Publish.** Export the record and the image to the online collection.

## A record in plain text

Each record is one small file, so it can outlive any software:

```yaml
id: AR-0412
title: Cobbler's last, beechwood
date: about 1910
place: Alder Row
material: beechwood, iron
notes: Worn at the heel; maker's mark on the sole.
```

## Pace

[[fig-pace]] shows how many objects the team can process per month at three levels of effort.

```chart
{
  "type": "bar",
  "id": "fig-pace",
  "caption": "Objects processed per month, by team effort, sample data",
  "unit": "objects",
  "labels": ["1 day/week", "2 days/week", "3 days/week"],
  "series": [{ "name": "Objects", "values": [60, 130, 210] }],
  "source": "Sample data for illustration."
}
```

At two days a week the museum finishes in about four years.[^pace]

# Choosing what to do first

Not every object is equally urgent. We suggest scoring each one on three questions.

- **Risk.** Is it fragile or fading?
- **Interest.** Do visitors and researchers ask about it?
- **Ease.** Can it be photographed in one minute?

> [!TIP] Start with the fading photographs
> They score high on risk and interest, and they are quick to shoot. Early wins keep volunteers motivated.

# Sharing the collection

An online collection needs a clear licence and a clear way to ask for a better image. The museum should say what visitors may reuse, and under what terms. See [the example policy](https://example.com/open-images) for wording to adapt.

## Keeping it going

Digitising is not a project with an end date. New gifts arrive every year. The workflow should become part of how the museum accepts a new object.

[^pace]: The estimate assumes no breaks longer than two weeks and one trained volunteer. Real progress will vary.
