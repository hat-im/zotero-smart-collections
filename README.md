# Smart Collections for Zotero

Collections that fill themselves from rules, like iTunes smart playlists.

## Use

Right-click a library or collection and choose **New Smart Collection…**. Set the
rules with Zotero's search conditions, including nested any/all groups, and
optionally limit the collection to a number of items selected by date added, date
modified, publication date, title, creator or at random.

The collection updates when your library changes, and hourly for rules about
relative dates. **Edit Smart Collection…** changes its rules.
**Stop Updating Smart Collection** turns it into a regular collection.

## Limits

- Membership belongs to the rules. Items added or removed by hand are reverted.
- Rules are stored on the computer that created them. The collection syncs, but
  only that computer updates it.
- Rules can't use "Unfiled Items" or the smart collection's own contents.

Requires Zotero 8 or later. Tested on Zotero 10.0.10.

## Develop

```sh
npm install
cp .env.example .env
npm start
npm test
npm run build
```

`npm test` runs in a throwaway profile and data folder under `.scaffold`. For
`npm start`, set a development profile and data folder in `.env` so it stays away
from your own library. On exit the scaffold can kill every running Zotero unless
`ZOTERO_PLUGIN_KILL_COMMAND = true` is set, as `.env.example` does.

## Licence

AGPL-3.0-or-later. Built from
[zotero-plugin-template](https://github.com/windingwind/zotero-plugin-template).
