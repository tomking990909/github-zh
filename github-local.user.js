// ==UserScript==
// @name                GitHub local (zh-CN)
// @name:zh-CN          GitHub 汉化脚本（自托管版）
// @namespace           https://github.com/tomking990909/github-zh
// @version             2.1.4
// @description         Translate GitHub.com UI into Simplified Chinese with a self-hosted dictionary; no third-party CDN, no outbound data.
// @description:zh-CN   GitHub 汉化插件：词典自托管，无第三方 CDN，无数据外发
// @author              IuLeoo (original), hardened by tomking990909
// @match               https://github.com/*
// @match               https://gist.github.com/*
// @grant               GM_getResourceText
// @resource            zh-CN https://cdn.jsdelivr.net/gh/tomking990909/github-zh@5b558e807a78efbcd50fe712b697325c444bab29/locales/zh-CN.json
// @run-at              document-idle
// @downloadURL         https://cdn.jsdelivr.net/gh/tomking990909/github-zh@main/github-local.user.js
// @updateURL           https://cdn.jsdelivr.net/gh/tomking990909/github-zh@main/github-local.user.js
// ==/UserScript==

(function () {
  'use strict';

  var RESOURCE_NAME = 'zh-CN';
  var RELATIVE_TAGS = { 'RELATIVE-TIME': true, 'TIME-AGO': true };
  var BLOCK_TAGS = { CODE: true, SCRIPT: true, LINK: true, IMG: true, SVG: true, TABLE: true, ARTICLE: true, PRE: true };
  var BLOCK_IDS = { readme: true, 'wiki-content': true };
  var BLOCK_CLASSES = ['CodeMirror', 'css-truncate'];
  var TIME_UNITS = [
    ['year', 31536000], ['month', 2592000], ['week', 604800],
    ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]
  ];

  var locales = loadLocales();
  var rtf = null;
  try {
    if (typeof Intl !== 'undefined' && Intl.RelativeTimeFormat) {
      rtf = new Intl.RelativeTimeFormat('zh-CN', { numeric: 'auto' });
    }
  } catch (e) { rtf = null; }

  translateByCssSelector();
  translateDescendants(document.body);
  watchUpdate();

  function loadLocales() {
    var cfg = { css: [], dict: {} };
    try {
      var raw = GM_getResourceText(RESOURCE_NAME);
      var parsed = JSON.parse(raw);
      if (Array.isArray(parsed.css)) cfg.css = parsed.css;
      if (parsed.dict && typeof parsed.dict === 'object') cfg.dict = parsed.dict;
    } catch (e) {
      console.warn('[GitHub local] 词典加载失败：', e);
    }
    return cfg;
  }

  function lookup(text) {
    if (!text) return '';
    var key = text.trim().toLowerCase().replace(/\u00a0/g, ' ').replace(/\s{2,}/g, ' ');
    if (!Object.prototype.hasOwnProperty.call(locales.dict, key)) return '';
    var val = locales.dict[key];
    return typeof val === 'string' ? val : '';
  }

  function translateElement(el) {
    var prop;
    if (el.tagName === 'INPUT') {
      prop = (el.type === 'button' || el.type === 'submit') ? 'value' : 'placeholder';
    } else {
      prop = 'data';
    }
    var raw = el[prop];
    if (typeof raw !== 'string') return;
    var source = raw.trim();
    if (!source) return;
    var translated = lookup(source);
    if (!translated) return;
    el[prop] = raw.replace(source, function () { return translated; });
  }

  function translateRelativeTimeEl(el) {
    if (!rtf) return;
    var dt = el.getAttribute('datetime');
    if (!dt) return;
    var ts = Date.parse(dt);
    if (isNaN(ts)) return;
    var diff = (ts - Date.now()) / 1000;
    var out = '';
    for (var i = 0; i < TIME_UNITS.length; i++) {
      var unit = TIME_UNITS[i][0];
      var secs = TIME_UNITS[i][1];
      if (Math.abs(diff) >= secs || unit === 'second') {
        out = rtf.format(Math.round(diff / secs), unit);
        break;
      }
    }
    if (out && el.textContent !== out) el.textContent = out;
  }

  function shouldTranslate(el) {
    if (!el || !el.tagName) return false;
    if (BLOCK_TAGS[el.tagName]) return false;
    if (el.id && BLOCK_IDS[el.id]) return false;
    if (el.classList) {
      for (var i = 0; i < BLOCK_CLASSES.length; i++) {
        if (el.classList.contains(BLOCK_CLASSES[i])) return false;
      }
    }
    return true;
  }

  function translateDescendants(node) {
    if (!node) return;
    if (node.nodeType === 3) { translateElement(node); return; }
    if (node.nodeType !== 1) return;
    if (RELATIVE_TAGS[node.tagName]) { translateRelativeTimeEl(node); return; }
    if (node.tagName === 'INPUT') { translateElement(node); return; }
    if (!shouldTranslate(node)) return;
    var children = node.childNodes;
    if (!children || !children.length) return;
    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      if (child.nodeType === 3) {
        translateElement(child);
      } else if (child.nodeType === 1) {
        translateDescendants(child);
      }
    }
  }

  function translateByCssSelector() {
    for (var i = 0; i < locales.css.length; i++) {
      var rule = locales.css[i];
      if (!rule || typeof rule.selector !== 'string' || typeof rule.key !== 'string') continue;
      if (typeof rule.replacement !== 'string') continue;
      var nodes;
      try { nodes = document.querySelectorAll(rule.selector); } catch (e) { continue; }
      for (var j = 0; j < nodes.length; j++) {
        if (rule.key === '!html') {
          nodes[j].textContent = rule.replacement;
        } else {
          nodes[j].setAttribute(rule.key, rule.replacement);
        }
      }
    }
  }

  function watchUpdate() {
    var Observer = window.MutationObserver || window.WebKitMutationObserver;
    if (!Observer || !document.body) return;
    var observer = new Observer(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          translateDescendants(added[j]);
        }
      }
    });
    observer.observe(document.body, { subtree: true, childList: true });
  }
})();
