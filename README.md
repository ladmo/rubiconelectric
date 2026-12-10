# Rubicon Electric website

This is the Jekyll site for rubiconelectricinc.com. It is published from the `gh-pages` branch.

## Recent work photos

The home page can show a Recent work section. It stays hidden until real job photos are added. Do not use stock photos.

1. Save the photo in `assets/images/recent/`. Use a short file name, such as `panel-upgrade.jpg`.
2. Open `_data/recent-work.yml`.
3. Remove the `[]` line if it is still there.
4. Add one block per photo:

```yaml
- image: panel-upgrade.jpg
  alt: Main panel after a 200 amp replacement
  caption: 200 amp panel replacement in Shingle Springs
```

`alt` is the description a screen reader reads. `caption` is the line under the photo. Use only photos of real Rubicon work, and do not include a customer's name, address, or price.

## Before and after photos

To show a before photo next to an after photo, use `before` and `after` instead of `image`:

```yaml
- before: panel-before.jpg
  before_alt: Old main panel before replacement
  after: panel-after.jpg
  after_alt: New 200 amp panel after replacement
  caption: 200 amp panel replacement
```

The section stays hidden until at least one entry is in the file. Do not add stock photos.
