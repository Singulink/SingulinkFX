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