# SingulinkFX

[![Chat on Discord](https://img.shields.io/discord/906246067773923490)](https://discord.gg/EkQhJFsBu6)

**SingulinkFX** is a fully responsive [DocFX](https://dotnet.github.io/docfx/) template used for Singulink projects to produce documentation that is familiar to those used to browsing Microsoft's .NET documentation.

**Features:**
- Responsive layout for all device sizes.
- Easily configurable colors and sidebar width.
- Light and dark theme with toggle (new in v3.1 - thanks [@mitchcapper](https://github.com/mitchcapper)!)
- Empty table columns are removed, so if you don't comment the parameters or return value on some methods then it won't display an empty description column.
- The table of contents supports 4 levels of items to properly facilitate usage together with the [`separatePages` member layout](https://dotnet.github.io/docfx/reference/docfx-json-reference.html#memberlayout).
- Conceptual (markdown) pages automatically use styles optimized for displaying articles.
- Optional "In this article" panel that floats alongside the content on wide screens and highlights the section being read.
- Optional previous / next page links at the bottom of each page.
- Includes [Bootstrap Icons](https://icons.getbootstrap.com/).

### Live Demos
- [Singulink.UI Docs](https://www.singulink.com/Docs/Singulink.UI/)
- [Singulink.IO.FileSystem Docs](https://www.singulink.com/Docs/Singulink.IO.FileSystem/)

![Light Mode Screenshot](./screenshots/light-mode.png)
![Method Page Screenshot](./screenshots/method.png)

### About Singulink

We are a small team of engineers and designers dedicated to building beautiful, functional and well-engineered software solutions. We offer very competitive rates as well as fixed-price contracts and welcome inquiries to discuss any custom development / project support needs you may have.

Visit https://github.com/Singulink to see our full list of publicly available libraries and other open-source projects.

## Getting Started

1. Download the template source or the zipped file from the [releases page](https://github.com/Singulink/SingulinkFX/releases).
2. Create a DocFX project folder (e.g. `Docs`) in the root of your repository, and initialize DocFX by running `docfx init` in the folder.
3. Copy the `singulinkfx` folder from this repository into `Docs/templates` (create the folder if needed).
4. In your `docfx.json` configuration file, modify the `build.template` property to reference the `singulinkfx` template (must be placed after the `default` template):
   ```json
   "template": ["default", "templates/singulinkfx"]
   ```
5. If you want the left-hand navigation to break out individual pages for each member, make sure you specify that in the `metadata.memberLayout` property:
   ```json
   {
     ...
     "metadata": [
     {
         "dest": "api",
         "includeExplicitInterfaceImplementations": true,
         "memberLayout": "separatePages",
     ...
   }
   ```

A real-world example of a .NET library using this template with a full configuration and articles can be found in the [Singulink.IO.FileSystem](https://github.com/Singulink/Singulink.IO.FileSystem) repository (check out the `Docs` folder). If you are new to DocFX you might also find it helpful for properly setting up the folder structure and table of contents.

## Versions and Upgrading

### Version 3.x

For use with DocFX v2.75+.

### Version 2.x

For use with DocFX v2.62 and above.

The `memberpage-extras` plugin has been removed for version 2+ of the template. DocFX v2.62 no longer shows explicit interface members by default. Furthermore, the functionality to group explicit interface implementations into their own section in the table of contents has been merged into the DocFX codebase and DocFX now has an option for including explicit interface implementations is in the works so the pluginis no longer necessary moving forward.

### Version 1.x

For DocFX versions older than v2.62 you should use [v1.1 of this template](https://github.com/Singulink/SingulinkFX/tree/v1.1).

## Customization

### Configuration

The following is a sample `docfx.json` global metadata section that demonstrates the usage of the options this theme offers:
```json
"globalMetadata": {
    "_appTitle": "Singulink.IO.FileSystem",
    "_appName": "File System",
    "_appFaviconPath": "images/favicon.png",
    "_appLogoPath": "images/logo.png",
    "_appFooter": "<strong>DocFX + Singulink = ♥</strong>",
    "_copyrightFooter": "© Singulink. All rights reserved.",
    "_enableSearch": true,
    "_disableSideFilter": false,
    "_enableNewTab": true,
    "_disableContribution": false,
    "_disableBreadcrumb": false,
    "_enablePrevNextLinks": false,
    "_enableAffix": false,
    "_disableArticleStyling": false,
}
```
![Configuration Areas](./screenshots/configuration.png)

The `_appLogoPath` image is displayed 35px tall (its width scales to match), so use an image at least 70px tall (e.g. 70x70 for a square logo) to keep it sharp on high-DPI / retina displays.

### Previous / Next Page Links

Set `_enablePrevNextLinks` to `true` to show links to the previous and next pages (in table of contents order) at the bottom of each page. It can also be enabled for only some pages, e.g. articles but not API docs (see [Enabling Features for Some Pages](#enabling-features-for-some-pages)). To change the link labels, override `partials/prevNext.tmpl.partial` in your sub-theme.

### "In This Article" Panel

Set `_enableAffix` to `true` to show an "In this article" panel to the right of the content that lists the page's headings and highlights the section currently being read. It lists the top two heading levels used on the page (`h2`/`h3` for articles, member groups and members for API pages) and stays in view as you scroll. The panel is only shown on screens at least 1400px wide so it doesn't squeeze the content on smaller devices, and it is hidden on pages without any headings. Its width can be changed with the `--affix-width` variable in `styles/config.css`, and it can also be enabled for only some pages (see below).

### Enabling Features for Some Pages

Like any other DocFX metadata value, the settings above can be set differently for a subset of pages with `fileMetadata` glob patterns, which override `globalMetadata`. For example, to show the previous / next links on articles but not on API pages, and the "In this article" panel only on API pages:

```json
"globalMetadata": {
    "_enablePrevNextLinks": true,
    "_enableAffix": true
},
"fileMetadata": {
    "_enablePrevNextLinks": {
        "api/**.yml": false
    },
    "_enableAffix": {
        "articles/**.md": false
    }
}
```

The patterns are relative to the `docfx.json` folder, so adjust `api/` to match your metadata `dest` folder. A setting can also be overridden on an individual markdown page in its YAML front matter:

```yaml
---
_enableAffix: false
---
```

### Colors and Layout

You can change any color as well as the width of the side bar and font sizes for desktop and mobile views. The values are defined in the `styles/config.css` file. The recommended approach to changing the default values is to create another directory inside `templates` for your sub-theme that overrides these values in a `styles/main.css` file, and add your theme to the end of the list of templates in `docfx.json`. Your `main.css` file will be automatically referenced in the output, there is no need to override any other template files.

### Custom Javascript

The `styles/main.js` file can be used to add your own custom Javascript. The recommended approach is to create another directory inside `templates` for your sub-theme, add a `styles/main.js` file, and add your theme to the end of the list of templates in `docfx.json`. Your `main.js` file will be automatically referenced in the output, there is no need to override any other template files.

### Article Styling

Conceptual (markdown) pages automatically use heading styles and spacing that are more suitable for articles than the ones used for API member docs. Supports up to 5 heading levels (`h1` to `h5` for HTML or `#` to `#####` for markdown).

To use the API doc styling on a conceptual page instead, set `_disableArticleStyling` to `true` in its YAML front matter (or for a set of pages with `fileMetadata`, or for all pages in `globalMetadata`). Article styling can also be applied to any HTML or markdown content manually by wrapping it in a `<div class="article"></div>`, which is how it had to be enabled in older versions of the template. Existing wrappers can be removed but are harmless if left in place.

## Attribution

Special thanks to [@jbltx](https://github.com/jbltx) for creating [DiscordFX](https://github.com/jbltx/DiscordFX) which was a great starting point for this template.
