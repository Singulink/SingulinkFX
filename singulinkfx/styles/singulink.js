// Theme toggle functionality.
//
// The initial data-theme attribute and highlight.js stylesheet state are set synchronously by an inline script in <head> (see head.tmpl.partial), which also
// exposes window.SingulinkTheme with resolve()/apply() helpers used here. The toggle button's icon/label are driven purely by CSS from [data-theme].

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    SingulinkTheme.apply(next);
}

// Follow the OS/browser preference until the user explicitly picks a theme.
if (window.matchMedia) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
        if (localStorage.getItem('theme')) return;
        SingulinkTheme.apply(SingulinkTheme.resolve(null));
    };
    if (mql.addEventListener) mql.addEventListener('change', onChange);
    else if (mql.addListener) mql.addListener(onChange);
}

function toggleMenu() {
               
    var sidebar = document.getElementById("sidebar");
    var blackout = document.getElementById("blackout");

    if (sidebar.style.left === "0px") 
    {
        sidebar.style.left = "-" + sidebar.getBoundingClientRect().width + "px";
        blackout.classList.remove("showThat");
        blackout.classList.add("hideThat");
    } 
    else 
    {
        sidebar.style.left = "0px";
        blackout.classList.remove("hideThat");
        blackout.classList.add("showThat");
    }
}

// Previous/next page links (opt-in via the _enablePrevNextLinks metadata flag, which renders the partials/prevNext placeholder).
//
// The sidebar TOC is loaded asynchronously by docfx.js, so we wait for it to show up and then link to the pages that come before and after the current
// page in TOC order. Duplicate entries (e.g. a parent node and its first child pointing at the same page) and external links are skipped.

function setupPrevNextLinks() {
    const container = document.getElementById('prev-next-links');
    const sidetoc = document.getElementById('sidetoc');

    if (!container || !sidetoc)
        return;

    if (document.getElementById('toc')) {
        renderPrevNextLinks(container);
        return;
    }

    const observer = new MutationObserver(function () {
        if (document.getElementById('toc')) {
            observer.disconnect();
            renderPrevNextLinks(container);
        }
    });

    observer.observe(sidetoc, { childList: true, subtree: true });
}

function renderPrevNextLinks(container) {
    // Matches docfx.js, which treats "page" and "page.html" as the same page. A trailing slash is treated as "index.html".
    function getPageKey(url) {
        let path = url.pathname;

        if (path.endsWith('/'))
            path += 'index.html';

        return url.protocol + '//' + url.host + path.replace(/\.html?$/i, '');
    }

    function getTitle(a) {
        return a.getAttribute('title') || a.textContent.trim();
    }

    const current = new URL(window.location.href);
    const pages = [];
    const pagesByKey = new Map();

    document.querySelectorAll('#toc a.sidebar-item[href]').forEach(function (a) {
        const url = new URL(a.href);

        if (url.protocol !== current.protocol || url.host !== current.host)
            return;

        const key = getPageKey(url);
        const existing = pagesByKey.get(key);

        if (existing) {
            // A parent node that points at the same page as one of its children: use the more specific child title.
            if (existing.item.contains(a))
                existing.title = getTitle(a);

            return;
        }

        const page = { key: key, href: a.href, title: getTitle(a), item: a.closest('li') || a };
        pagesByKey.set(key, page);
        pages.push(page);
    });

    const currentKey = getPageKey(current);
    const index = pages.findIndex(function (p) { return p.key === currentKey; });

    if (index < 0)
        return;

    function setLink(selector, page) {
        const link = container.querySelector(selector);

        if (!link || !page)
            return false;

        link.href = page.href;
        link.title = page.title;
        link.querySelector('.prev-next-title').textContent = page.title;
        link.hidden = false;
        return true;
    }

    const hasPrev = setLink('.prev-link', pages[index - 1]);
    const hasNext = setLink('.next-link', pages[index + 1]);

    container.hidden = !hasPrev && !hasNext;
}

// "In this article" panel (opt-in via the _enableAffix metadata flag, which renders the partials/inThisArticle placeholder).
//
// Lists the top two heading levels used in the article (h2/h3 for conceptual articles, h3/h4 for API pages) and highlights the section currently being
// read. CSS only shows the panel on wide screens, where it doesn't take too much width away from the content.

function setupInThisArticle() {
    const panel = document.getElementById('in-this-article');
    const content = document.getElementById('_content');

    if (!panel || !content)
        return;

    const allHeadings = Array.from(content.querySelectorAll('h2[id], h3[id], h4[id]'));

    if (allHeadings.length === 0)
        return;

    const getLevel = h => parseInt(h.tagName.substring(1), 10);
    const topLevel = Math.min.apply(null, allHeadings.map(getLevel));
    const headings = allHeadings.filter(h => getLevel(h) <= topLevel + 1);
    const list = panel.querySelector('.in-this-article-list');

    const links = headings.map(function (h) {
        // Strip the anchor-js link from the heading text.
        const clone = h.cloneNode(true);
        clone.querySelectorAll('.anchorjs-link').forEach(e => e.remove());

        const a = document.createElement('a');
        a.href = '#' + encodeURIComponent(h.id);
        a.textContent = clone.textContent.trim();

        const li = document.createElement('li');

        if (getLevel(h) > topLevel)
            li.className = 'level2';

        li.appendChild(a);
        list.appendChild(li);
        return a;
    });

    panel.hidden = false;

    function getScrollContainer() {
        for (let e = content.parentElement; e && e !== document.body; e = e.parentElement) {
            const overflowY = getComputedStyle(e).overflowY;

            if ((overflowY === 'auto' || overflowY === 'scroll') && e.scrollHeight > e.clientHeight)
                return e;
        }

        return document.scrollingElement || document.documentElement;
    }

    let activeIndex = -2;
    let updateQueued = false;

    function update() {
        updateQueued = false;

        // Don't bother tracking while the panel is hidden by CSS on narrow screens.
        if (panel.offsetParent === null)
            return;

        const threshold = 100;
        let index = -1;

        for (let i = 0; i < headings.length; i++) {
            if (headings[i].getBoundingClientRect().top > threshold)
                break;

            index = i;
        }

        // Sections at the very end of the page may never scroll up to the threshold, so once we hit the bottom, highlight the last visible heading.
        const sc = getScrollContainer();

        if (sc.scrollTop > 0 && sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 2) {
            for (let i = headings.length - 1; i > index; i--) {
                if (headings[i].getBoundingClientRect().top < window.innerHeight) {
                    index = i;
                    break;
                }
            }
        }

        if (index === activeIndex)
            return;

        activeIndex = index;
        links.forEach((a, i) => a.classList.toggle('active', i === index));

        // Keep the active link visible if the panel itself has to scroll (without scrolling the page like scrollIntoView() would).
        const active = links[index];

        if (active && panel.scrollHeight > panel.clientHeight) {
            const top = active.offsetTop - panel.offsetTop;

            if (top < panel.scrollTop)
                panel.scrollTop = top;
            else if (top + active.offsetHeight > panel.scrollTop + panel.clientHeight)
                panel.scrollTop = top + active.offsetHeight - panel.clientHeight;
        }
    }

    function queueUpdate() {
        if (!updateQueued) {
            updateQueued = true;
            requestAnimationFrame(update);
        }
    }

    // Capture scroll events from whichever element actually scrolls the content.
    document.addEventListener('scroll', queueUpdate, { capture: true, passive: true });
    window.addEventListener('resize', queueUpdate);
    window.addEventListener('hashchange', queueUpdate);
    queueUpdate();
}

// jQuery .deepest(): https://gist.github.com/geraldfullam/3a151078b55599277da4

(function ($) {
    $.fn.deepest = function (selector) {
        var deepestLevel  = 0,
            $deepestChild,
            $deepestChildSet;
     
        this.each(function () {
            $parent = $(this);
            $parent
                .find((selector || '*'))
                .each(function () {
                    if (!this.firstChild || this.firstChild.nodeType !== 1) {
                        var levelsToParent = $(this).parentsUntil($parent).length;
                        if (levelsToParent > deepestLevel) {
                            deepestLevel = levelsToParent;
                            $deepestChild = $(this);
                        } else if (levelsToParent === deepestLevel) {
                            $deepestChild = !$deepestChild ? $(this) : $deepestChild.add(this);
                        }
                    }
                });
            $deepestChildSet = !$deepestChildSet ? $deepestChild : $deepestChildSet.add($deepestChild);
        });
            
        return this.pushStack($deepestChildSet || [], 'deepest', selector || '');
    };
}(jQuery));

$(function() {
    // Setup theme toggle button
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }

    setupPrevNextLinks();
    setupInThisArticle();

    $('table').each(function(a, tbl) {
        var currentTableRows = $(tbl).find('tbody tr').length;
        $(tbl).find('th').each(function(i) {
            var remove = 0;
            var currentTable = $(this).parents('table');

            var tds = currentTable.find('tr td:nth-child(' + (i + 1) + ')');
            tds.each(function(j) { if ($(this).text().trim() === '') remove++; });

            if (remove == currentTableRows) {
                $(this).hide();
                tds.hide();
            }
        });
    });

    function scrollToc() {
        var activeTocItem = $('.sidebar').deepest('.sidebar-item.active')[0]
    
        if (activeTocItem) {
            activeTocItem.scrollIntoView({ block: "center" });
        }
        else{
            setTimeout(scrollToc, 200);
        }
    }

    setTimeout(scrollToc, 200);
});