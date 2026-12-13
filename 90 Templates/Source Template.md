---
title: "{{title}}"
date: "{{date}}"
tags:
  - source
media_type: book | audiobook | video | podcast | article
author: ""
topic: ""
status: active
url: ""
isbn_or_id: ""
---

# {{title}}

- **Author / Speaker:**
- **Media Type:**
- **Link / Edition:** *(ensure page numbers match printed edition or PDF++ page labels)*

## Why I'm Reading / Listening

What problem, mental model, or skill curriculum does this feed?

## Chapter / Timestamp Index

-

## Linked Full-Paragraph Quotes

```base
filters:
  and:
    - file.hasTag("quote")
    - 'file.hasLink(this.file)'
views:
  - type: table
    name: "Quotes from This Source"
    order:
      - file.name
      - locator
      - topic
```
