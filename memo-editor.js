/* Mémo modifiable par l'équipe du fonds — versions privées (10/10/2026).
 *
 * Pour TOUT lecteur : si l'équipe a modifié le mémo depuis la publication statique,
 * la dernière version remplace le contenu de la page aussitôt (la page statique la
 * rattrape ~3 min plus tard).
 * Pour un membre de l'équipe du fonds connecté (session signée du code email) : le mémo
 * s'ouvre en DOSSIER modifiable, comme le dossier comité du cockpit — une barre d'édition
 * en tête (mise en forme, note, section, annuler, enregistrer, aperçu, export PDF) et, à
 * gauche, le contenu du dossier (cocher ce qui part dans le PDF, glisser pour réordonner,
 * renommer, supprimer, ajouter). Chaque enregistrement est une version.
 * Profund (?embed=cockpit&reader=1) garde l'aperçu, le Plan et les exports, sans aucune
 * commande d'édition, même pour un membre connecté. Chargé par proplace-chat-memo.js.
 * 11/10 — tout autre lecteur de la page (sans compte de l'équipe) a la même barre d'aperçu :
 * ☰ Plan, le PDF mis en forme, le deck, et « Se connecter » ; connecté, l'édition s'ouvre.
 * 13/11 — « 📑 2-pager » en tête des exports (tout le dossier en quelques pages A4, l'avis humain par-dessus
 * le verdict) ; ?pager=1 ouvre sa fenêtre, ?discuter=1 (bouton et QR code du 2-pager) la fenêtre jaune
 * « Discuter de {société} avec Alexandre ».
 */
(function () {
  'use strict';
  if (window.PPMemoEditor) return;
  // An editorial uses the very same reader, without a memo record or transport.
  // This explicit contract remains read-only even with a signed member cookie.
  var editorial = window.__PP_EDITORIAL_READER__;
  editorial = editorial && editorial.kind === 'editorial' && editorial.readOnly === true ? editorial : null;
  var meta = document.querySelector('meta[name="stan-deal"]');
  var area = document.querySelector('.content-area');
  if ((!meta && !editorial) || !area) return;
  var ctx;
  try { ctx = editorial ? { name: String(editorial.title || '') } : JSON.parse(meta.content); } catch (_) { return; }
  var record = ctx.airtable_record || ctx.deal_id || '';
  if (!editorial && !/^rec[a-zA-Z0-9]{10,30}$/.test(record)) return;
  var API = (window.__PP_MEMO_EDITS_API__ || 'https://alexandre-79537--memo-edits-fastapi-app.modal.run') + '/memos/' + record;
  // 27/10 — le lien « Mémo interactif » du mail porte #ppedit=… : un droit d'édition sur CE
  // dossier, pour le navigateur intégré de Gmail qui n'a pas le cookie de connexion de Chrome
  // (execution/memo_edit_token.py). Gardé pour ce dossier, retiré de l'adresse affichée.
  var GRANT = editGrant();
  function editGrant() {
    if (editorial || !record) return '';
    var key = 'ppme-edit:' + record;
    try {
      var m = /[#&]ppedit=([^&]+)/.exec(location.hash || '');
      if (!m) return localStorage.getItem(key) || '';
      var tok = decodeURIComponent(m[1]);
      try { localStorage.setItem(key, tok); } catch (_) { /* navigation privée : gardé en mémoire */ }
      var rest = location.hash.replace(/[#&]ppedit=[^&]*/, '').replace(/^&/, '');
      history.replaceState(null, '', location.pathname + location.search + (rest ? '#' + rest.replace(/^#/, '') : ''));
      return tok;
    } catch (_) { return ''; }
  }
  // 03/11 (Antoine) — FR / EN. Le mémo, sa barre, son dossier PDF et son deck sont par défaut dans la
  // langue du mémo (celle du fonds) ; le bouton FR / EN (?lang=fr|en) les donne dans l'autre langue,
  // traduits par le serveur (lecture seule : seul le mémo d'origine se modifie). <html lang> vaut « fr »
  // sur les pages publiées avant le 03/11 : la langue vient de data-memo-lang, du texte, puis de la méta.
  var MEMO_LANG = editorial ? ((document.documentElement.lang || 'fr').toLowerCase().indexOf('en') === 0 ? 'en' : 'fr') : memoLang();
  var PARAM_LANG = editorial ? '' : urlLang();
  var VIEW_LANG = PARAM_LANG || MEMO_LANG;
  var LANGVIEW = !!PARAM_LANG && (PARAM_LANG !== MEMO_LANG || MEMO_LANG === 'en');
  // un mémo anglais publié avant le 03/11 garde des passages en français : ses lecteurs le lisent corrigé
  var LEGACY_EN = !editorial && MEMO_LANG === 'en' && !document.documentElement.getAttribute('data-memo-lang');
  var LANGQ = LANGVIEW ? VIEW_LANG : '';        // la langue demandée au serveur pour le contenu
  var en = VIEW_LANG === 'en';
  if (!editorial) { try { document.documentElement.lang = VIEW_LANG; } catch (_) { /* attribut en lecture seule */ } }
  function urlLang() {
    var m = /[?&]lang=(fr|en)(?:&|$)/i.exec(location.search);
    return m ? m[1].toLowerCase() : '';
  }
  function memoLang() {
    var h = document.documentElement;
    var marked = String(h.getAttribute('data-memo-lang') || '').toLowerCase();
    if (marked === 'fr' || marked === 'en') return marked;
    if (String(h.lang || '').toLowerCase().indexOf('en') === 0) return 'en';   // le gabarit écrit toujours « fr »
    var text = String(area.textContent || '').slice(0, 60000).toLowerCase();
    var fr = (text.match(/(?:^|[^a-zà-ÿ])(le|la|les|des|du|une|est|et|pour|avec|dans|sur|qui|que|sont|aux|cette|ces|pas|par|leur)(?=[^a-zà-ÿ]|$)/g) || []).length;
    var eng = (text.match(/(?:^|[^a-zà-ÿ])(the|and|of|with|for|is|are|was|this|that|from|by|to|in|on|its|their|has|have|which)(?=[^a-zà-ÿ]|$)/g) || []).length;
    if (Math.max(fr, eng) >= 30) {
      if (fr >= 2 * eng) return 'fr';
      if (eng >= 2 * fr) return 'en';
    }
    var lg = String((ctx && ctx.lang) || h.lang || 'fr').toLowerCase();
    return lg.indexOf('en') === 0 || lg.indexOf('ang') === 0 ? 'en' : 'fr';
  }
  // 10/10 — l'onglet Mémo du cockpit montre CETTE page, intégrée (?embed=cockpit) : même éditeur,
  // sans barre latérale ni bouton Stan ; le contenu du dossier passe dans la barre (☰ Plan)
  var EMBED = !!editorial || /[?&]embed=cockpit(&|$)/.test(location.search);
  // Profund uses the original memo, with its reader tools and no editing session.
  // 03/11 — le mémo lu dans une autre langue (?lang=) se lit seulement, pour tous.
  var READER = !!editorial || LANGVIEW || (EMBED && /[?&]reader=1(&|$)/.test(location.search));
  // 11/10 — un lecteur de la page sans compte de l'équipe : le même aperçu (GUEST lève READER)
  var GUEST = false;
  var T = en ? {
    error: 'Could not save: ', close: 'Close',
    memoK: 'The memo', directHint: 'The memo is edited right in the page, like the committee pack: editing bar at the top, dossier contents on the left. Every save is a version.',
    published: function (n, at) { return 'Version ' + n + ' · published by Stan' + (at ? ' · ' + at : ''); },
    current: function (n, who, at) { return 'Version ' + n + ' · ' + who + (at ? ' · ' + at : ''); },
    pdf: '📄 Committee pack (PDF)', allVersions: 'All versions', currentTag: 'current', show: 'View',
    kinds: { generated: 'Generated by Stan', edit: 'Edited by', stan: 'Proposed by Stan, approved by', restore: 'Restored by' },
    saves: function (n) { return n + ' saves'; },
    viewing: function (n, when) { return 'You are viewing version ' + n + ' of ' + when + ' (read only).'; },
    restore: 'Restore this version', backToLatest: 'Back to the latest',
    restored: function (n) { return 'Version restored as version ' + n + '.'; },
    conflict: function (by) { return 'The memo was changed by ' + by + ' in the meantime: reload the latest version.'; }
  } : {
    error: 'Enregistrement impossible : ', close: 'Fermer',
    memoK: 'Le mémo', directHint: 'Le mémo se modifie directement dans la page, comme le dossier comité : barre d’édition en haut, contenu du dossier à gauche. Chaque enregistrement est une version.',
    published: function (n, at) { return 'Version ' + n + ' · publiée par Stan' + (at ? ' · ' + at : ''); },
    current: function (n, who, at) { return 'Version ' + n + ' · ' + who + (at ? ' · ' + at : ''); },
    pdf: '📄 Dossier comité (PDF)', allVersions: 'Toutes les versions', currentTag: 'actuelle', show: 'Afficher',
    kinds: { generated: 'Générée par Stan', edit: 'Modifiée par', stan: 'Proposée par Stan, validée par', restore: 'Restaurée par' },
    saves: function (n) { return n + ' enregistrements'; },
    viewing: function (n, when) { return 'Vous regardez la version ' + n + ' du ' + when + ' (lecture seule).'; },
    restore: 'Restaurer cette version', backToLatest: 'Revenir à la dernière',
    restored: function (n) { return 'Version restaurée : c’est maintenant la version ' + n + '.'; },
    conflict: function (by) { return 'Le mémo a été modifié par ' + by + ' entre-temps : rechargez la dernière version.'; }
  };
  var state = { head: null, role: '', email: '', company: '', fund: '', open: false, preview: 0 };
  window.PPMemoEditor = { version: 20, state: state, embed: EMBED, reader: READER, editorial: !!editorial };

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { node.setAttribute(k, attrs[k]); });
    if (text != null) node.textContent = text;
    return node;
  }
  function session() {
    try {
      var cookie = document.cookie.split('; ').find(function (c) { return c.indexOf('proplace_auth=') === 0; });
      if (!cookie) return stanSession();
      var auth = JSON.parse(atob(decodeURIComponent(cookie.slice('proplace_auth='.length))));
      return auth && typeof auth.member_session === 'string' ? auth.member_session : stanSession();
    } catch (_) { return stanSession(); }
  }
  // la connexion faite dans la fenêtre de Stan, quand son cookie ne se lit pas ici
  function stanSession() {
    var SJ = window.StanJourney;
    try { return SJ && typeof SJ.session === 'function' ? String(SJ.session() || '') : ''; } catch (_) { return ''; }
  }
  // 20/12 — un mémo privé (ouvert par la page 404 après connexion) : chaque appel porte la session
  var PRIVE = !!window.__PP_MEMO_PRIVE__;
  function authHeaders(headers) {
    var s = session();
    if (s) headers['X-Member-Session'] = s;
    if (GRANT) headers['X-Memo-Edit'] = GRANT;
    return headers;
  }
  function api(path, method, body) {
    if (editorial) return Promise.resolve({ ok: false, status: 0 });
    var headers = authHeaders(body ? { 'Content-Type': 'application/json' } : {});
    return fetch(API + path, { method: method || 'GET', headers: headers, credentials: 'omit',
      body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); });
  }

  // The human opinion is live Airtable content, separate from editable memo versions.
  // Suggestions remain private until an authenticated operator explicitly validates them.
  var humanReview = null, humanReviewSequence = 0, humanReviewEditing = false, humanReviewSaving = false;
  var humanReviewReadOnly = READER, humanReviewSession = session();
  // 15/10 (Antoine) — « Avis humain » dans la barre, à gauche d'Aperçu : l'avis se lit et se
  // valide dans un popup, comme dans le cockpit ; l'encadré sous la conviction reste pour le lecteur.
  var humanDialog = null;
  function humanReviewShown() {
    return !!(humanReview && humanReview.ok && (humanReview.note || (humanReview.can_edit && !humanReviewReadOnly)));
  }
  function syncHumanButton() {
    var x = typeof doc !== 'undefined' && doc && doc.bar && doc.bar.querySelector('[data-cmd="human"]');
    if (!x) return;
    var shown = humanReviewShown();
    if (x.hidden === !shown && x.classList.contains('ppme-human-done') === !!(humanReview && humanReview.note)) return;
    x.hidden = !shown;
    x.classList.toggle('ppme-human-done', !!(humanReview && humanReview.note));
    x.setAttribute('data-l0', (humanReview && humanReview.note ? '✓ ' : '') + (en ? 'Human opinion' : 'Avis humain'));
    applyLabel(x);
    fitBar();
  }
  function openHumanDialog() {
    if (!humanReviewShown()) return;
    closeHumanDialog();
    if (humanReview.can_edit && !humanReviewReadOnly && !humanReview.note) humanReviewEditing = true;
    var back = el('div', { class: 'ppme-ui ppme-hr-back' });
    var name = memoName();
    var dlg = el('div', { class: 'ppme-hr-dialog', role: 'dialog', 'aria-modal': 'true',
      'aria-label': (en ? 'Human opinion' : 'Avis humain') + (name ? ' · ' + name : '') });
    var head = el('header');
    head.appendChild(el('strong', {}, (en ? 'Human opinion' : 'Avis humain') + (name ? ' · ' + name : '')));
    var x = el('button', { type: 'button', class: 'ppme-hr-x', 'aria-label': T.close, title: T.close }, '×');
    x.onclick = closeHumanDialog;
    head.appendChild(x);
    dlg.appendChild(head);
    dlg.appendChild(el('p', { class: 'ppme-hr-help' }, en
      ? 'Your Corporate Developer’s perspective, alongside Stan’s verdict. The validated opinion is shared in the memo and the daily / weekly briefs.'
      : 'Le regard de votre Corporate Developer, en complément du verdict de Stan. L’avis validé est partagé dans le mémo et les briefs quotidiens / hebdomadaires.'));
    dlg.appendChild(el('div', { class: 'ppme-hr-body' }));
    // 13/11 (Antoine) — en pied, discret : la suite naturelle de l'avis, en parler (fenêtre jaune « Discuter »)
    var foot = el('footer', { class: 'ppme-hr-foot' });
    var talk = el('button', { type: 'button', class: 'ppme-hr-discuss' }, discussLabels().link);
    talk.onclick = function () { closeHumanDialog(); openDiscuss(); };
    foot.appendChild(talk);
    dlg.appendChild(foot);
    back.appendChild(dlg);
    back.addEventListener('mousedown', function (e) { if (e.target === back) closeHumanDialog(); });
    document.body.appendChild(back);
    humanDialog = back;
    paintHumanReview();
    var first = dlg.querySelector('textarea') || x;
    first.focus();
  }
  function closeHumanDialog() {
    if (!humanDialog) return;
    humanDialog.remove(); humanDialog = null;
    if (!humanReviewSaving) { humanReviewEditing = false; paintHumanReview(); }
    var b = typeof doc !== 'undefined' && doc && doc.bar && doc.bar.querySelector('[data-cmd="human"]');
    if (b) b.focus();
  }
  document.addEventListener('keydown', function (e) { if (humanDialog && e.key === 'Escape') closeHumanDialog(); });
  function paintHumanReview() {
    if (editorial || !humanReview || !humanReview.ok) return;
    syncHumanButton();
    paintDiscussNote();                    // 13/11 — la fenêtre « Discuter » montre l'avis validé dès qu'il arrive
    if (humanDialog) {
      var body = humanDialog.querySelector('.ppme-hr-body');
      body.textContent = '';
      fillHumanReview(body);
      // pendant la saisie de l'avis, pas de sortie vers « Discuter » : le texte en cours serait perdu
      var foot = humanDialog.querySelector('.ppme-hr-foot');
      if (foot) foot.hidden = humanReviewEditing;
    }
    var old = area.querySelector('.ppme-human-review');
    if (old) old.remove();
    var anchor = area.querySelector('#conviction') || area.querySelector('#verdict');
    if (!anchor) return;
    var box = el('aside', { class: 'ppme-ui ppme-human-review', contenteditable: 'false', 'aria-label': en ? 'Human opinion' : 'Avis humain' });
    box.style.cssText = 'margin:16px 0;padding:18px;border:1px solid #dfc484;border-left:3px solid #b58835;border-radius:10px;background:#fffaf0;color:#244938;font:14px/1.55 system-ui,sans-serif';
    box.appendChild(el('strong', {}, en ? 'Your Corporate Developer’s opinion' : 'L’avis de votre Corporate Developer'));
    // l'édition se fait dans le popup quand il est ouvert : l'encadré n'y montre que l'avis
    fillHumanReview(box, !!humanDialog);
    anchor.insertAdjacentElement('afterend', box);
  }
  function fillHumanReview(box, readOnly) {
    if (humanReview.note) {
      var note = el('p', {}, humanReview.note);
      note.style.whiteSpace = 'pre-wrap'; note.style.overflowWrap = 'anywhere';
      box.appendChild(note);
    } else box.appendChild(el('p', {}, en ? 'The human opinion has not been validated yet.' : 'L’avis humain n’a pas encore été validé.'));
    var editable = humanReview.can_edit && !humanReviewReadOnly && !readOnly;
    if (editable) {
      var open = el('button', { type: 'button', class: 'ppme-hr-open' }, humanReview.note ? (en ? 'Edit the human opinion' : 'Modifier l’avis humain') : (en ? 'Review and validate the suggested opinion' : 'Relire et valider l’avis proposé'));
      open.onclick = function () { humanReviewEditing = !humanReviewEditing; paintHumanReview(); };
      box.appendChild(open);
      if (humanReviewEditing) {
        var label = el('label', {}, humanReview.note ? (en ? 'Opinion shared with the client' : 'Avis partagé avec le client') : (en ? 'Stan’s draft · review before validating' : 'Proposition de Stan · à relire et valider'));
        label.style.cssText = 'display:block;margin-top:12px;font-weight:600';
        var input = el('textarea', { rows: '6', maxlength: '4000', 'aria-label': en ? 'Opinion shared with the client' : 'Avis partagé avec le client' });
        input.value = humanReview.note || humanReview.suggestion || '';
        input.style.cssText = 'display:block;box-sizing:border-box;width:100%;padding:10px;margin:8px 0;background:#fff;border:1px solid #c5d6ce;border-radius:6px;font:14px/1.5 system-ui;color:#244938;resize:vertical';
        label.appendChild(input); box.appendChild(label);
        if (humanReview.note && humanReview.suggestion) {
          var latest = el('button', { type: 'button' }, en ? 'Use Stan’s latest draft' : 'Reprendre la dernière proposition de Stan');
          latest.onclick = function () { if (!humanReviewSaving) input.value = humanReview.suggestion; };
          box.appendChild(latest);
        }
        box.appendChild(el('p', {}, en ? 'Your validation shares this opinion in the cockpit and daily / weekly briefs. Stan’s verdict is preserved.' : 'Votre validation partage cet avis dans le cockpit et les briefs quotidiens / hebdomadaires. Le verdict de Stan est conservé.'));
        var status = el('p', { role: 'status' });
        var save = el('button', { type: 'button', class: 'ppme-hr-go' }, en ? 'Validate the opinion for the client' : 'Valider l’avis pour le client');
        save.onclick = function () {
          if (!input.value.trim() || humanReviewSaving) return;
          humanReviewSaving = true; save.disabled = true;
          var submittedSession = session();
          var body = { op: 'save', text: input.value.trim(), expected_note: humanReview.note || '', lang: en ? 'en' : 'fr' };
          api('/human-review', 'POST', body).then(function (result) {
            if (session() !== submittedSession) { refreshHumanReview(); return; }
            if (!result.ok) throw new Error(result.error || result.detail || result.status);
            humanReview = result; humanReviewEditing = false; paintHumanReview();
          }).catch(function (error) { status.textContent = T.error + error.message; })
            .finally(function () {
              humanReviewSaving = false; save.disabled = false;
              if (session() !== submittedSession) refreshHumanReview();
            });
        };
        box.appendChild(save); box.appendChild(status);
      }
    }
  }
  function refreshHumanReview() {
    if (humanReviewSession !== session()) {
      humanReviewSession = session(); humanReview = null; humanReviewEditing = false;
      humanReviewSequence++;
      var previous = area.querySelector('.ppme-human-review');
      if (previous) previous.remove();
      if (humanDialog) { humanDialog.remove(); humanDialog = null; }
      syncHumanButton();
      paintDiscussNote();
    }
    if (editorial || humanReviewSaving || humanReviewEditing) return;
    var sequence = ++humanReviewSequence;
    api('/human-review').then(function (result) {
      if (!result.ok) return null;
      if (result.can_edit && !humanReviewReadOnly) return api('/human-review', 'POST', { op: 'get', lang: en ? 'en' : 'fr' });
      return result;
    }).then(function (result) {
      if (sequence !== humanReviewSequence || !result || !result.ok) return;
      humanReview = result; paintHumanReview();
    }).catch(function () { /* Existing memo content remains readable if the opinion service is unavailable. */ });
  }
  /* ── 13/11 (Antoine) — « Discuter de {société} avec Alexandre » (?discuter=1) ─────────────────
   * Le bouton et le QR code du 2-pager mènent ici, comme le pied de la fenêtre « Avis humain » : une
   * fenêtre jaune (le jaune de l'avis humain) où le lecteur — connecté ou non, souvent sur téléphone —
   * écrit au Corporate Developer humain : contacter le dirigeant, creuser, quelles suites donner.
   * Le message part par une route publique en écriture seule (aucun jeton dans la page ni dans le PDF,
   * rien ne se lit en retour) : il s'inscrit au fil de décision du dossier et Alexandre est prévenu par
   * mail ; le contact ne figure que dans ce mail. Aucun appel réseau avant l'envoi. En marque blanche,
   * « votre Corporate Developer » remplace « Alexandre » et tout texte passe par wlText(). */
  var DISCUSS_API = 'https://alexandre-79537--proplace-chat-proxy-fastapi-app.modal.run/cibles/pager-discuss';
  var discuss = { back: null, fields: null, draft: null, busy: false, from: null };
  function wl(t) { return brandOn ? wlText(t, brandOn) : String(t); }
  function discussLabels() {
    var white = !!brandOn, name = memoName();
    var H = white ? (en ? 'your Corporate Developer' : 'votre Corporate Developer') : 'Alexandre';
    var Hc = H.charAt(0).toUpperCase() + H.slice(1);
    var L = en ? {
      title: 'Discuss ' + (name || 'this file') + ' with ' + H, link: 'Discuss this file with ' + H,
      intro: 'The final word is human: ' + (white ? H : 'Alexandre, your Corporate Developer,') + ' answers your questions on this file. Reach out, dig deeper, decide: let’s talk about the concrete next steps.',
      noteK: white ? 'Your Corporate Developer’s opinion' : 'Alexandre’s opinion',
      noNote: 'No human opinion has been validated on this file yet: ask for it below.',
      startsK: 'A question to start with',
      starts: ['Should we contact the CEO?', 'What should we dig into before going further?', 'What are the concrete next steps for this file?'],
      text: 'Your message', textPh: 'Your question, or what you expect from this file…',
      who: 'Your name', contact: 'Your email or phone (so that ' + H + ' can reply)', optional: 'Optional',
      fine: 'Your email or phone is passed on to ' + H + ' only; it never appears in the file.',
      send: 'Send to ' + H, sending: 'Sending…', needText: 'Write your message.', needName: 'Enter your name.',
      // 13/11 — un lecteur anonyme ne lit pas le fil : la réponse promise passe par son contact s'il en a laissé un
      sent: 'Message sent. ' + Hc + ' has been notified and will reply directly, using the contact details you left.',
      sentNoContact: 'Message sent. ' + Hc + ' has been notified. The reply will appear in this file’s decision thread, visible from your cockpit: leave an email or phone number for a direct reply.',
      sentQuiet: 'Message received: it is now in this file’s decision thread. The email alert did not go out; for a quick reply, send it again in a few minutes.',
      failed: 'The message could not be sent. Check your connection and try again.',
      capped: 'The message limit for this file has been reached for now. Please try again a little later.',
      missing: 'This file has no published memo: the message could not be delivered.',
      invalid: 'Message refused: check your text (1,500 characters at most).'
    } : {
      title: 'Discuter de ' + (name || 'ce dossier') + ' avec ' + H, link: 'Discuter de ce dossier avec ' + H,
      intro: 'Le dernier mot est humain\u00a0: ' + (white ? H : 'Alexandre, votre Corporate Developer,') + ' répond à vos questions sur ce dossier. Contacter, creuser, décider\u00a0: parlons des suites concrètes à donner.',
      noteK: white ? 'L’avis de votre Corporate Developer' : 'L’avis d’Alexandre',
      noNote: 'L’avis humain n’est pas encore validé sur ce dossier\u00a0: demandez-le ci-dessous.',
      startsK: 'Une question pour commencer',
      starts: ['Faut-il contacter le dirigeant\u00a0?', 'Que faut-il creuser avant d’aller plus loin\u00a0?', 'Quelles suites concrètes donner à ce dossier\u00a0?'],
      text: 'Votre message', textPh: 'Votre question, ou ce que vous attendez de ce dossier…',
      who: 'Votre nom', contact: 'Votre e-mail ou téléphone (pour qu' + (white ? 'e ' : '’') + H + ' vous réponde)', optional: 'Facultatif',
      fine: 'Votre e-mail ou téléphone n’est transmis qu’à ' + H + '\u00a0; il n’apparaît jamais dans le dossier.',
      send: 'Envoyer à ' + H, sending: 'Envoi…', needText: 'Écrivez votre message.', needName: 'Indiquez votre nom.',
      sent: 'Message envoyé. ' + Hc + ' est prévenu et vous répond directement, au contact que vous avez laissé.',
      sentNoContact: 'Message envoyé. ' + Hc + ' est prévenu. Sa réponse arrivera dans le fil de décision de ce dossier, visible depuis votre cockpit : pour une réponse directe, laissez un e-mail ou un téléphone.',
      sentQuiet: 'Message bien reçu : il est inscrit au fil de décision de ce dossier. L’alerte par mail n’est pas partie ; pour une réponse rapide, renvoyez-le dans quelques minutes.',
      failed: 'L’envoi a échoué. Vérifiez votre connexion, puis réessayez.',
      capped: 'Le plafond de messages de ce dossier est atteint pour le moment. Réessayez un peu plus tard.',
      missing: 'Ce dossier n’a pas de mémo publié\u00a0: le message n’a pas pu être transmis.',
      invalid: 'Message refusé\u00a0: vérifiez votre texte (1\u00a0500 caractères au plus).'
    };
    Object.keys(L).forEach(function (k) { L[k] = Array.isArray(L[k]) ? L[k].map(wl) : wl(L[k]); });
    return L;
  }
  function openDiscuss() {
    if (editorial) return;
    unselectMedia();                       // sinon ⌫ dans le message retirerait l'image sélectionnée du mémo
    injectCss();
    closeDiscuss();
    var L = discussLabels(), from = document.activeElement;
    var back = el('div', { class: 'ppme-ui ppme-hr-back ppme-disc-back' });
    var dlg = el('div', { class: 'ppme-hr-dialog ppme-disc', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ppme-disc-t' });
    var head = el('header');
    head.appendChild(el('strong', { id: 'ppme-disc-t' }, L.title));
    var x = el('button', { type: 'button', class: 'ppme-hr-x', 'aria-label': T.close, title: T.close }, '×');
    x.onclick = closeDiscuss;
    head.appendChild(x);
    dlg.appendChild(head);
    dlg.appendChild(el('p', { class: 'ppme-disc-intro' }, L.intro));
    var note = el('div', { class: 'ppme-disc-note' });
    note.hidden = true;
    dlg.appendChild(note);
    var form = el('form', { class: 'ppme-disc-form', novalidate: 'novalidate' });
    var field = function (label, node) {
      var lab = el('label', { class: 'ppme-disc-f' });
      lab.appendChild(el('span', {}, label));
      lab.appendChild(node);
      form.appendChild(lab);
      return node;
    };
    // les amorces juste au-dessus du message qu'elles pré-remplissent, puis qui écrit : de haut en bas sur un téléphone
    form.appendChild(el('span', { class: 'ppme-disc-k', id: 'ppme-disc-sk' }, L.startsK));
    var starts = el('div', { class: 'ppme-disc-starts', role: 'group', 'aria-labelledby': 'ppme-disc-sk' });
    form.appendChild(starts);
    var text = field(L.text, el('textarea', { name: 'text', rows: '4', maxlength: '1500', placeholder: L.textPh }));
    var who = field(L.who, el('input', { type: 'text', name: 'who', maxlength: '40', autocomplete: 'name' }));
    var contact = field(L.contact, el('input', { type: 'text', name: 'contact', maxlength: '120', autocomplete: 'email', placeholder: L.optional }));
    // pot de miel : un champ que le lecteur ne voit pas et n'atteint pas au clavier ; le serveur écarte qui le remplit
    var trap = el('div', { class: 'ppme-disc-hp', 'aria-hidden': 'true' });
    var site = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
    trap.appendChild(site);
    form.appendChild(trap);
    form.appendChild(el('p', { class: 'ppme-disc-fine' }, L.fine));
    // le pied reste visible quand la fenêtre défile (téléphone) : le bouton d'envoi et ce qui manque, toujours sous les yeux
    var foot = el('div', { class: 'ppme-disc-foot' });
    var status = el('p', { class: 'ppme-disc-status', role: 'status', 'aria-live': 'polite' });
    foot.appendChild(status);
    var act = el('div', { class: 'ppme-disc-act' });
    var cancel = el('button', { type: 'button', class: 'ppme-disc-cancel' }, T.close);
    cancel.onclick = closeDiscuss;
    var send = el('button', { type: 'submit', class: 'ppme-disc-send' }, L.send);
    act.appendChild(cancel);
    act.appendChild(send);
    foot.appendChild(act);
    form.appendChild(foot);
    var say = function (msg, node) {
      status.className = 'ppme-disc-status' + (msg ? ' err' : '');
      status.textContent = msg || '';
      if (node) node.focus();
    };
    L.starts.forEach(function (q) {
      var b = el('button', { type: 'button' }, q);
      b.onclick = function () {
        var cur = text.value.trim();
        // une amorce remplace une amorce ; elle s'ajoute à ce que le lecteur a déjà écrit
        text.value = !cur || L.starts.indexOf(cur) >= 0 ? q : (cur.indexOf(q) >= 0 ? cur : cur + '\n' + q);
        say('');
        text.focus();
        try { text.setSelectionRange(text.value.length, text.value.length); } catch (_) { /* curseur laissé où il est */ }
      };
      starts.appendChild(b);
    });
    if (discuss.draft) { text.value = discuss.draft.text; who.value = discuss.draft.who; contact.value = discuss.draft.contact; }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (discuss.busy) return;
      var body = { record: record, text: text.value.trim().slice(0, 1500), who: who.value.trim().slice(0, 40),
        contact: contact.value.trim().slice(0, 120), lang: VIEW_LANG, website: site.value };
      if (!body.text) { say(L.needText, text); return; }
      if (!body.who) { say(L.needName, who); return; }
      discuss.busy = true;
      send.disabled = true;
      send.textContent = L.sending;
      say('');
      // ni session ni jeton : la route n'en demande pas, et un 2-pager circule
      fetch(DISCUSS_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', body: JSON.stringify(body) })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            return { status: r.status, ok: r.status >= 200 && r.status < 300 && j.ok !== false, notified: j.notified };
          });
        }).catch(function () { return { status: 0, ok: false }; })
        .then(function (res) {
          discuss.busy = false;
          var msg = res.ok ? (res.notified === false ? L.sentQuiet : body.contact ? L.sent : L.sentNoContact)
            : res.status === 429 ? L.capped : res.status === 404 ? L.missing
            : res.status === 400 || res.status === 422 ? L.invalid : L.failed;
          if (res.ok) discuss.draft = null;
          if (discuss.back !== back) { toast(msg); return; }       // fermée pendant l'envoi : le résultat se dit quand même
          if (!res.ok) { send.disabled = false; send.textContent = L.send; say(msg, send); return; }
          var done = el('div', { class: 'ppme-disc-done' });
          done.appendChild(el('p', { role: 'status' }, '✓ ' + msg));
          var end = el('div', { class: 'ppme-disc-act' });
          var close = el('button', { type: 'button', class: 'ppme-disc-send' }, T.close);
          close.onclick = closeDiscuss;
          end.appendChild(close);
          done.appendChild(end);
          dlg.replaceChild(done, form);
          discuss.fields = null;
          close.focus();
        });
    });
    dlg.appendChild(form);
    back.appendChild(dlg);
    back.addEventListener('mousedown', function (e) { if (e.target === back) closeDiscuss(); });
    document.body.appendChild(back);
    discuss.back = back;
    discuss.fields = { text: text, who: who, contact: contact };
    discuss.from = from;
    paintDiscussNote();
    starts.firstChild.focus();             // une amorce, pas un champ : le clavier d'un téléphone ne masque pas la fenêtre
  }
  function closeDiscuss() {
    var back = discuss.back;
    if (!back) return;
    var f = discuss.fields;
    if (f) discuss.draft = { text: f.text.value, who: f.who.value, contact: f.contact.value };   // une fermeture par mégarde ne perd rien
    back.remove();
    discuss.back = null;
    discuss.fields = null;
    var from = discuss.from;
    discuss.from = null;
    try { if (from && from !== document.body && document.contains(from)) from.focus(); } catch (_) { /* l'élément a disparu */ }
  }
  // l'avis humain validé en tête de la fenêtre, dès qu'il est chargé (jamais le brouillon proposé par Stan)
  function paintDiscussNote() {
    var box = discuss.back && discuss.back.querySelector('.ppme-disc-note');
    if (!box) return;
    var known = !!(humanReview && humanReview.ok);
    box.textContent = '';
    box.hidden = !known;
    if (!known) return;
    var L = discussLabels();
    box.className = 'ppme-disc-note' + (humanReview.note ? '' : ' ppme-disc-none');
    if (humanReview.note) box.appendChild(el('strong', {}, L.noteK));
    box.appendChild(el('p', {}, humanReview.note ? wl(humanReview.note) : L.noNote));
  }
  // au clavier : Échap ferme, Tab et Maj+Tab restent dans la fenêtre
  document.addEventListener('keydown', function (e) {
    var back = discuss.back;
    if (!back) return;
    if (e.key === 'Escape') { closeDiscuss(); return; }
    if (e.key !== 'Tab') return;
    var stops = Array.prototype.filter.call(back.querySelectorAll('button, input, textarea'), function (n) {
      return !n.disabled && n.getAttribute('tabindex') !== '-1';
    });
    if (!stops.length) return;
    var first = stops[0], last = stops[stops.length - 1], cur = document.activeElement;
    if (!back.contains(cur)) { e.preventDefault(); first.focus(); }
    else if (e.shiftKey && cur === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && cur === last) { e.preventDefault(); first.focus(); }
  });
  function pageVersion() {
    var m = document.querySelector('meta[name="pp-memo-version"]');
    return m ? parseInt(m.getAttribute('content'), 10) || 0 : 0;
  }
  function setPageVersion(n) {
    var m = document.querySelector('meta[name="pp-memo-version"]');
    if (!m) { m = el('meta', { name: 'pp-memo-version' }); document.head.appendChild(m); }
    m.setAttribute('content', String(n));
  }
  function when(iso) {
    var d = new Date(iso || '');
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString(en ? 'en-GB' : 'fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }
  function hour(iso) {
    var d = new Date(iso || '');
    return isNaN(d.getTime()) ? '' : d.toLocaleTimeString(en ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  function shortWho(email) { return String(email || '').split('@')[0] || 'Stan'; }
  // « profund vc » → « Profund VC » (le nom du fonds tel qu'Airtable le range)
  function fundLabel(fund) {
    var f = String(fund || '').trim();
    if (!f || f !== f.toLowerCase()) return f;
    return f.replace(/\b\w/g, function (c) { return c.toUpperCase(); })
      .replace(/\b(Vc|Pe|Lbo|Sa|Sas|Ag|Gmbh)\b/g, function (w) { return w.toUpperCase(); });
  }
  function sections() { return Array.prototype.slice.call(area.querySelectorAll('.section-container[id]')); }
  function toast(text, actions) {
    var old = document.querySelector('.ppme-toast');
    if (old) old.remove();
    var box = el('div', { class: 'ppme-toast', role: 'status' });
    box.appendChild(el('span', {}, text));
    (actions || []).forEach(function (a) {
      var b = el('button', { type: 'button' }, a.label);
      b.onclick = function () { box.remove(); a.run(); };
      box.appendChild(b);
    });
    var x = el('button', { type: 'button', class: 'ppme-x', 'aria-label': T.close }, '×');
    x.onclick = function () { box.remove(); };
    box.appendChild(x);
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, actions ? 9000 : 7000);
  }

  /* ── la dernière version pour tout lecteur ─────────────────────────────── */
  // les bibliothèques déjà chargées par la page (d3, markmap) ne sont pas rechargées à chaque version
  var loadedSrc = {};
  Array.prototype.forEach.call(document.scripts, function (sc) { if (sc.src) loadedSrc[sc.src] = 1; });
  function replayScripts(root) {
    // des scripts insérés par innerHTML ne s'exécutent pas : on les rejoue (graphiques, carte mentale)
    Array.prototype.forEach.call(root.querySelectorAll('script'), function (old) {
      if (old.src && loadedSrc[old.src]) return;
      if (old.src) loadedSrc[old.src] = 1;
      var s = document.createElement('script');
      Array.prototype.forEach.call(old.attributes, function (a) { s.setAttribute(a.name, a.value); });
      s.text = old.text;
      old.parentNode.replaceChild(s, old);
    });
  }
  function swapArea(html, keep) {
    area.innerHTML = html;
    var fresh = area.querySelectorAll('.markmap');
    if (keep && keep.length && keep.length === fresh.length) {
      Array.prototype.forEach.call(fresh, function (n, i) {
        Array.prototype.forEach.call(n.attributes, function (a) { if (a.name.indexOf('data-pp-') === 0) keep[i].setAttribute(a.name, a.value); });
        n.parentNode.replaceChild(keep[i], n);
      });
    }
    replayScripts(area);
    paintHumanReview();
    // A saved version may still contain the old quality banner. Let the
    // presentation layer refresh this new DOM after every document/version load.
    window.dispatchEvent(new Event('proplace:memo:content-ready'));
  }
  // 03/11 — la version dans la langue demandée (LANGQ) : le serveur la traduit en fond la première
  // fois (« pending », environ une minute) ; la page redemande toutes les 3 s, puis l'affiche.
  var langN = 0;
  function contentPath(n) {
    var q = [];
    if (n) q.push('n=' + n);
    if (LANGQ) q.push('lang=' + LANGQ);
    return '/content' + (q.length ? '?' + q.join('&') : '');
  }
  function fetchContent(n, tries) {
    return api(contentPath(n)).then(function (c) {
      if (c && c.pending && LANGQ && tries < 100) {
        langNote('pending');
        return new Promise(function (ok) { setTimeout(ok, 3000); }).then(function () { return fetchContent(n, tries + 1); });
      }
      if (LANGQ) langNote(c && c.ok ? (c.translated ? 'done' : 'same') : 'failed');
      return c;
    }, function (e) { if (LANGQ) langNote('failed'); throw e; });
  }
  function swapSidebar(html) {
    var sb = document.querySelector('.sidebar');
    if (!sb || !html) return;
    var keep = sb.querySelector('.ppme-lang');
    sb.innerHTML = html;
    if (keep) sb.insertBefore(keep, sb.firstChild);
    renderAccount();
  }
  function loadVersion(n, asHead) {
    return fetchContent(asHead ? 0 : n, 0).then(function (c) {
      if (!c || !c.ok || !c.content_area) return null;
      // rien à traduire et la page affiche déjà cette version : on ne la recharge pas
      if (LANGQ && c.translated === false && (!pageVersion() || pageVersion() === c.n)) { langN = c.n; return c; }
      stopEditor();
      if (c.sidebar) swapSidebar(c.sidebar);
      swapArea(c.content_area);
      if (asHead) setPageVersion(c.n);
      if (LANGQ) langN = c.n;
      return c;
    });
  }
  function langNote(kind) {
    if (!LANGVIEW || editorial) return;              // la mise en conformité d'un ancien mémo reste discrète
    injectCss();
    var note = langNoteEl || (langNoteEl = el('div', { class: 'ppme-ui ppme-langnote', role: 'status' }));
    // DANS le contenu, en tête : en lecture, .main-wrapper est une grille (barre latérale | contenu) ;
    // posée entre les deux, la note prenait la colonne du mémo et le rejetait sous la barre latérale
    placeLangNote(note);
    var from = MEMO_LANG === 'en' ? (en ? 'English' : 'l’anglais') : (en ? 'French' : 'du français');
    note.innerHTML = '';
    note.hidden = kind === 'same';
    if (kind === 'pending') {
      note.appendChild(el('span', { class: 'ppme-spin', 'aria-hidden': 'true' }));
      note.appendChild(document.createTextNode(en ? ' Translating the memo into English… about a minute, the first time only.'
        : ' Traduction du mémo en français… environ une minute, la première fois seulement.'));
      return;
    }
    note.appendChild(document.createTextNode(kind === 'failed'
      ? (en ? 'The translation is unavailable right now: the memo is shown in its original language. ' : 'La traduction est indisponible pour le moment : le mémo s’affiche dans sa langue d’origine. ')
      : (en ? 'Automatic translation from ' + from + ' — the reference version is the original. ' : 'Traduction automatique ' + (MEMO_LANG === 'en' ? 'de ' : '') + from + ' — la version de référence est l’original. ')));
    var back = el('a', { href: '#', class: 'ppme-langnote-back' }, en ? 'Read the original (' + MEMO_LANG.toUpperCase() + ')' : 'Lire l’original (' + MEMO_LANG.toUpperCase() + ')');
    back.onclick = function (e) { e.preventDefault(); switchLang(MEMO_LANG); };
    note.appendChild(back);
  }
  var langNoteEl = null;               // gardée : remplacer le contenu la détache, elle y revient
  function placeLangNote(note) {
    note = note || langNoteEl;
    if (note && area.firstChild !== note) area.insertBefore(note, area.firstChild);
  }
  // une version rechargée remplace le contenu : la note revient en tête
  window.addEventListener('proplace:memo:content-ready', function () { if (LANGVIEW) placeLangNote(); });
  function switchLang(lang) {
    if (lang === VIEW_LANG && !(LANGVIEW && lang === MEMO_LANG)) return;
    try {
      var u = new URL(location.href);
      if (lang === MEMO_LANG) u.searchParams.delete('lang'); else u.searchParams.set('lang', lang);
      location.assign(u.pathname + u.search + u.hash);
    } catch (_) { location.search = lang === MEMO_LANG ? '' : '?lang=' + lang; }
  }
  // le bouton FR / EN : en haut à gauche de la page (barre latérale), dans la barre du mémo intégré au cockpit
  function mountLangSwitch() {
    if (editorial || !meta) return;
    injectCss();
    var box = document.querySelector('.ppme-lang');
    if (!box) {
      box = el('div', { class: 'ppme-ui ppme-lang', role: 'group', 'aria-label': en ? 'Memo language' : 'Langue du mémo' });
      ['en', 'fr'].forEach(function (l) {
        var b = el('button', { type: 'button', 'data-lang': l, 'aria-pressed': String(l === VIEW_LANG),
          title: l === MEMO_LANG ? (en ? 'The memo in its original language' : 'Le mémo dans sa langue d’origine')
            : (l === 'fr' ? 'Lire ce mémo, son 2-pager, son PDF et son deck en français (traduction automatique)'
              : 'Read this memo, its 2-pager, its PDF and its deck in English (automatic translation)') }, l.toUpperCase());
        if (l === VIEW_LANG) b.className = 'on';
        b.onclick = function () { switchLang(l); };
        box.appendChild(b);
      });
    }
    var sb = !EMBED && document.querySelector('.sidebar');
    var tools = doc.bar && doc.bar.querySelector('.ppme-dbar-tools');
    if (sb && getComputedStyle(sb).display !== 'none') {
      box.classList.remove('ppme-lang-float');
      if (sb.firstChild !== box) sb.insertBefore(box, sb.firstChild);
    } else if (tools) {
      box.classList.remove('ppme-lang-float');
      if (tools.firstChild !== box) tools.insertBefore(box, tools.firstChild);
    } else if (!box.parentNode || box.parentNode === document.body) {
      box.classList.add('ppme-lang-float');
      if (!box.parentNode) document.body.appendChild(box);
    }
  }
  // un ancien mémo anglais lu sans compte : ses passages restés en français arrivent traduits
  function conformLegacy() {
    if (!LEGACY_EN || PARAM_LANG || LANGQ || (state.role && !READER)) return;
    LANGQ = 'en';
    loadVersion(0, true).then(function (c) { if (!c || !c.translated) { LANGQ = ''; langN = 0; } },
      function () { LANGQ = ''; });
  }
  /* ── 17/10 — la page du mémo en marque blanche (fonds Entreprise, en essai ou en aperçu privé) ───
   * Le dossier comité et le deck étaient déjà aux couleurs du fonds ; la page aussi désormais, pour
   * TOUS ses lecteurs (les QR codes du dossier y mènent) : sa couleur à la place du vert de marque
   * (le vert de sens — scores, verdicts, forces — reste vert), son logo, plus de « Proplace » ni de
   * « Stan » dans ce que lit un lecteur. L'adresse reste analysis.proplace.co. L'équipe du fonds, quand
   * elle modifie le mémo, voit son texte tel quel : rien de ce nettoyage n'est jamais enregistré. */
  var BRAND_KEY = 'ppme-brand:' + record;
  var brandOn = null;
  var BRAND_HEX = /#177A55|#177A55|#12684A|#0B6B35|#C9DDD0|#EAF2EC|#F1F6F2|#F6FBF8|#CFE7D9|rgba\(18,\s*161,\s*80,/gi;
  function hexRgb(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(h || ''));
    if (!m) return '15,29,51';
    return [0, 2, 4].map(function (i) { return parseInt(m[1].slice(i, i + 2), 16); }).join(',');
  }
  function brandSwap(b, m) {
    var k = m.toUpperCase().replace(/\s+/g, '');
    if (k.indexOf('RGBA(') === 0) return 'rgba(' + hexRgb(b.accent) + ',';
    // le vert des boutons (texte blanc dessus) prend la teinte FONCÉE de la marque : lisible même pour un rose
    return ({ '#177A55': b.accent_d, '#177A55': b.accent_d, '#12684A': b.ink, '#0B6B35': b.ink, '#C9DDD0': b.line,
              '#EAF2EC': b.soft, '#F1F6F2': b.tint, '#F6FBF8': b.tint, '#CFE7D9': b.line })[k] || m;
  }
  function recolorEditorCss() {
    var st = document.getElementById('ppme-css');
    if (!st || !brandOn) return;
    if (st.ppOrig == null) st.ppOrig = st.textContent;
    st.textContent = st.ppOrig.replace(BRAND_HEX, function (m) { return brandSwap(brandOn, m); });
  }
  function wlText(t, b) {
    var who = b.short || b.name || '';
    var out = String(t)
      .replace(/\b(préparée?s?|rédigée?s?|prepared|written)\s+(?:par|by)\s+proplace(?:\.co|\.tech)?\s+(pour|for)\b/gi, '$1 $2')
      .replace(/\s+(?:de|by|from|d['’]après)\s+Stan(?![\w-])/g, '')
      .replace(/\bStan['’]s\s+/g, '')
      .replace(/,?\s+(?:avec|with)\s+Stan(?![\w-])/g, '');
    if (who) {
      out = out.replace(/(^|[^\w-])Stan(?![\w-])/g, '$1' + who)
        .replace(/(^|[^\w./@-])proplace(?:\.co|\.tech)?(?!\.?[\w/@-])/gi, '$1' + who);
      if (b.slug && b.slug.toLowerCase() !== who.toLowerCase()) {
        out = out.replace(new RegExp('(^|[^\\w./@-])' + b.slug.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![\\w/@-])', 'gi'), '$1' + who);
      }
    }
    return out;
  }
  function cleanText(root, b) {
    if (!root) return;
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        return p && /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|TEXTAREA)$/.test(p.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var n, todo = [];
    while ((n = walk.nextNode())) if (/Stan|proplace/i.test(n.nodeValue) || (b.slug && n.nodeValue.toLowerCase().indexOf(b.slug.toLowerCase()) >= 0)) todo.push(n);
    todo.forEach(function (x) { var v = wlText(x.nodeValue, b); if (v !== x.nodeValue) x.nodeValue = v; });
  }
  // le lecteur (pas l'équipe en train de modifier) : le texte sans Proplace ni Stan, le lien du cockpit retiré
  function brandReader() {
    var b = brandOn;
    if (!b || (state.role && !READER) || (doc.on && !doc.reading)) return;
    cleanText(area, b);
    cleanText(document.querySelector('.sidebar'), b);
    var link = document.querySelector('.sidebar-fund-link');
    if (link) {
      link.removeAttribute('href');
      link.style.cursor = 'default';
      var cta = link.querySelector('.sidebar-fund-cta');
      if (cta) cta.style.setProperty('display', 'none', 'important');
    }
    var fab = document.getElementById('stan-fabBtn');
    if (fab && !session()) fab.style.setProperty('display', 'none', 'important');   // l'espace de travail du fonds n'est pas pour son comité
  }
  function applyBrand(b) {
    brandOn = b;
    var st = document.getElementById('ppme-brand');
    if (!st) { st = el('style', { id: 'ppme-brand' }); document.head.appendChild(st); }
    st.textContent = ':root{--pp-green:' + b.accent + ';--pp-green-h:' + b.accent_d + ';--pp-green-tx:' + b.accent_d
      + ';--pp-green-bg:' + b.soft + ';--pp-green-bd:' + b.line + ';--pp-green-chip:' + b.soft + '}'
      + '.content-area sup.pp-cite a,.content-area a[href^="#src-"]{color:' + b.accent_d + '!important}'
      + '.sidebar .meta-block a,.sidebar-logo-wrap a{color:' + b.accent_d + '!important}'
      + '[contenteditable="true"]:focus{outline-color:' + b.accent_d + '!important}'
      + '.pp-preview .pp-preview-cta{background:' + b.ink + '!important}';
    recolorEditorCss();
    var wrap = document.querySelector('.sidebar-logo-wrap');
    var meta = wrap && wrap.querySelector('p.meta-text');
    if (meta) meta.textContent = en ? 'Memo prepared for ' + b.name + ' with AI tools; key facts are sourced in the memo.'
      : 'Mémo préparé pour ' + b.name + ' à l’aide d’outils d’IA ; les faits clés sont sourcés dans le mémo.';
    if (b.logo_url) {
      // un mémo généré avant que le fonds ait un logo n'a pas d'image : on la pose (en haut, et au pied de la barre)
      var fundLink = document.querySelector('.sidebar-fund-link');
      if (fundLink && !fundLink.querySelector('img')) {
        fundLink.insertBefore(el('img', { class: 'sidebar-fund-logo', src: b.logo_url, alt: b.name }), fundLink.firstChild);
      } else if (!fundLink && !document.querySelector('.sidebar-fund-logo')) {
        var sbar = document.querySelector('.sidebar');
        if (sbar) {
          var top = el('div', { class: 'sidebar-fund-link ppme-brand-logo' });
          top.appendChild(el('img', { class: 'sidebar-fund-logo', src: b.logo_url, alt: b.name }));
          sbar.insertBefore(top, sbar.firstChild);
        }
      }
      if (wrap && !wrap.querySelector('img')) {
        wrap.insertBefore(el('img', { src: b.logo_url, alt: b.name,
          style: 'max-width:110px;height:auto;margin:0 0 10px 0;display:block;opacity:.85' }), wrap.firstChild);
      }
      Array.prototype.forEach.call(document.querySelectorAll('.sidebar-fund-logo, .sidebar-logo-wrap img'), function (img) {
        if (img.getAttribute('src') !== b.logo_url) img.setAttribute('src', b.logo_url);
        img.setAttribute('alt', b.name);
      });
    }
    var company = memoName();
    document.title = (company ? company + ' — ' : '') + (en ? 'Investment memo' : 'Mémo d’investissement') + (b.name ? ' · ' + b.name : '');
    D.loginHint = en ? 'Sign in to edit the memo' : 'Connectez-vous pour modifier le mémo';
    D.signOutHint = en ? 'Sign out on this browser' : 'Vous déconnecter sur ce navigateur';
    var relabel = function () {
      var fab = document.getElementById('stan-fabBtn');
      if (!fab) return;
      fab.textContent = en ? 'Workspace' : 'Parcours';
      fab.setAttribute('aria-label', en ? 'Open the workspace' : 'Ouvrir le Parcours');
    };
    relabel();
    setTimeout(relabel, 1500);
    setTimeout(function () { relabel(); brandReader(); }, 5000);
    brandReader();
  }
  function brandFromHead(h) {
    try {
      if (h && h.white_label && h.brand && h.brand.accent) {
        localStorage.setItem(BRAND_KEY, JSON.stringify(h.brand));
        applyBrand(h.brand);
      } else if (h && h.ok && h.white_label === false) {
        localStorage.removeItem(BRAND_KEY);
      }
    } catch (_) { if (h && h.brand && h.brand.accent) applyBrand(h.brand); }
  }
  function restoreBrand() {
    try {
      var b = JSON.parse(localStorage.getItem(BRAND_KEY) || 'null');
      if (b && b.accent) applyBrand(b);
    } catch (_) { /* pas de stockage : la marque arrive avec /head */ }
  }
  window.addEventListener('proplace:memo:content-ready', function () { brandReader(); mountGesture(); aimDeepen(); });
  function syncLatest() {
    return api('/head').then(function (h) {
      if (!h.ok) return;
      brandFromHead(h);
      var mine = pageVersion();
      if (READER && mine > h.n) return;
      var previous = state.head;
      state.head = h;
      // 03/11 — lu dans une autre langue : la version traduite, chargée une fois par version
      if (LANGQ ? langN !== h.n : (mine ? mine < h.n : h.edited)) return loadVersion(h.n, true).then(function (c) {
        if (READER && !c) state.head = previous;
        return c;
      }, function () { if (READER) state.head = previous; });
    }).catch(function () {});
  }

  var readerPending = false, readerPrinting = false, readerVersion = 0;
  function startReader() {
    injectCss();
    dropLegacyEditorStyles();          // sinon _base.css neutralise le gras sous [contenteditable]
    doc.reading = true;
    document.body.classList.add('ppme-reading', 'ppme-reader');
    Array.prototype.forEach.call(area.querySelectorAll('[contenteditable]'), function (node) { node.setAttribute('contenteditable', 'false'); });
    sections().forEach(function (sec) { sec.setAttribute('contenteditable', 'false'); });
    buildBar();
    renderReaderRail();
    status('idle');
    composeReading();
    fitBar();
    if (window.parent !== window) window.parent.postMessage({ type: 'proplace:memo:reader-ready', record: record }, 'https://proplace.co');
    var head = state.head;
    if (head && head.n !== readerVersion) { readerVersion = head.n; tellCockpit(head); }
  }
  // 11/10 — « on doit pouvoir voir tout le nouveau système en mode aperçu sans modification si on
  // n'est pas connecté, modifier si on l'est, et se connecter depuis la barre » (Antoine)
  function startGuest() {
    if (EMBED || GUEST || state.role || doc.on) return;
    GUEST = READER = true;
    startReader();
  }
  function stopGuest() {
    if (!GUEST) return;
    GUEST = READER = false;
    clearReading();
    document.body.classList.remove('ppme-reading', 'ppme-reader');
    if (doc.rail) { doc.rail.remove(); doc.rail = null; }
    if (doc.bar) { doc.bar.remove(); doc.bar = null; }
    doc.reading = false;
    doc.railOpen = false;
  }
  // 11/10 — « prévois un endroit pour se déconnecter, en haut à gauche à côté de Ouvrir le deal flow,
  // et pour se connecter au même endroit » (Antoine)
  function accountCookie() {
    try {
      var cookie = document.cookie.split('; ').find(function (c) { return c.indexOf('proplace_auth=') === 0; });
      return (cookie && JSON.parse(atob(decodeURIComponent(cookie.slice('proplace_auth='.length))))) || {};
    } catch (_) { return {}; }
  }
  function accountEmail() {
    var auth = accountCookie();
    return typeof auth.email === 'string' ? auth.email : '';
  }
  // le fonds de ce compte, en slug : celui de la session signée, sinon celui du cookie (auth.ts, headerAuthState)
  function accountFund() {
    var auth = accountCookie(), signed = String(auth.member_session || '').split('~');
    var fund = (signed.length === 6 && signed[0] === 'ppin1' && signed[2]) || auth.fund_type || '';
    return String(fund).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
  }
  function renderAccount() {
    var sb = document.querySelector('.sidebar');
    if (EMBED || !sb) return;
    injectCss();
    var box = sb.querySelector('.ppme-account') || el('div', { class: 'ppme-ui ppme-account' });
    var link = sb.querySelector(':scope > .sidebar-fund-link');
    if (link) { if (link.nextSibling !== box) sb.insertBefore(box, link.nextSibling); }
    else if (box.parentNode !== sb) sb.insertBefore(box, sb.firstChild);
    box.innerHTML = '';
    if (session() || state.role) {
      var who = state.email || accountEmail();
      // 13/10 (Antoine) — « ● Connecté · alexandre@proplace.co · Profund VC », sous « Ouvrir le deal flow »
      var label = '● ' + D.signedIn + (who ? ' · ' + who : '') + (state.fund ? ' · ' + fundLabel(state.fund) : '');
      box.appendChild(el('span', { class: 'ppme-acc-who', title: label }, label));
      var out = el('button', { type: 'button', class: 'ppme-acc-btn', title: D.signOutHint }, D.signOut);
      out.onclick = logout;
      box.appendChild(out);
    } else {
      var inn = el('button', { type: 'button', class: 'ppme-acc-btn ppme-acc-in', title: D.loginHint }, D.login);
      inn.onclick = login;
      box.appendChild(inn);
    }
  }
  function syncAccount() {
    renderAccount();
    var b = doc.bar && doc.bar.querySelector('[data-cmd="login"]');
    if (b) b.hidden = !!(session() || state.role);
    fitBar();
  }
  function logout() {
    // le même cookie que le site efface (proplace/src/lib/auth.ts, clearAuthCookie)
    var site = /(^|\.)proplace\.co$/.test(location.hostname);
    document.cookie = 'proplace_auth=; ' + (site ? 'domain=.proplace.co; path=/; max-age=0; secure; samesite=lax' : 'path=/; max-age=0; samesite=lax');
    var SJ = window.StanJourney;
    try { if (SJ && typeof SJ.logout === 'function') SJ.logout(); } catch (_) { /* panneau absent */ }
    try { sessionStorage.removeItem('ppj-access:' + record); sessionStorage.removeItem('ppj-key:' + record); } catch (_) { /* stockage bloqué */ }
    try { localStorage.removeItem('ppme-edit:' + record); } catch (_) { /* stockage bloqué */ }
    location.reload();
  }
  function login() {
    var SJ = window.StanJourney;
    if (SJ && typeof SJ.login === 'function') { SJ.login(); return; }
    if (SJ && SJ.open) { SJ.open('roadmap'); return; }
    window.open('https://proplace.co/fr/compte', '_blank', 'noopener');
  }
  /* ── 11/10 — la lecture du mémo, comme le dossier comité ─────────────────────────────────────
   * « Rendre le mémo en ligne plus lisible, plus scannable, plus professionnel, avec des boxes
   * parfaites — sans changer le contenu ni les textes » (Antoine, d'après le PDF). Partout (lecteurs,
   * aperçu, cockpit, et pendant l'édition, comme un traitement de texte), une passe repère les motifs
   * du mémo — intitulé en gras seul, champs « Type : … », questions Q1 · Constat · Évaluation, attaques
   * en italique, séparateurs — et pose des classes ppme-r-* : la feuille de lecture en dessine des
   * cartes, des intitulés, des pastilles. Aucun nœud ajouté, aucun texte touché ; serialize() retire
   * les classes ppme-*, l'enregistrement n'en voit rien. Chaque section reçoit aussi son surtitre
   * « 08 · SYNERGIES » (variable CSS du conteneur). */
  var FAMILY = [['market', 'Marché', 'Market'], ['value-chain', 'Chaîne de valeur', 'Value chain'],
    ['competition', 'Concurrence', 'Competition'], ['company', 'Société', 'Company'], ['identity', 'Société', 'Company'],
    ['cap-table', 'Société', 'Company'], ['swot', 'SWOT', 'SWOT'], ['scenario', 'Synergies', 'Synergies'],
    ['synerg', 'Synergies', 'Synergies'], ['action-plan', 'Plan d’action', 'Action plan'], ['conviction', 'Conviction', 'Conviction'],
    ['financial', 'Finances', 'Financials'], ['roi', 'Valorisation', 'Valuation'], ['sources', 'Sources', 'Sources'],
    ['due-diligence', 'Due diligence', 'Due diligence'], ['portfolio', 'Portefeuille', 'Portfolio'], ['pp-', 'Note de l’équipe', 'Team note']];
  // les conteneurs de texte d'une section (la section elle-même se compose à part : querySelectorAll
  // ne renvoie jamais l'élément sur lequel on l'appelle, même avec :scope)
  var FLOWS = ':scope > .text-block, :scope > .text-col, :scope > .text-full-width, :scope > .angle-deep-dive, '
    + ':scope > .split-container > .text-col, :scope > .text-block > .angle-deep-dive';
  function rText(n) { return (n.textContent || '').replace(/\s+/g, ' ').trim(); }
  function kidsOf(p) {
    return Array.prototype.filter.call(p.childNodes, function (c) {
      return !(c.nodeType === 3 && !c.textContent.trim()) && !(c.nodeType === 1 && c.tagName === 'BR');
    });
  }
  // le rôle d'un paragraphe du mémo, d'après sa forme (jamais d'après son texte exact)
  function readKind(n) {
    // « <h4>Q2.</h4> » : une question dont le générateur n'a gardé que le numéro, en intertitre
    if (/^H[4-6]$/.test(n.tagName)) return /^Q\s?\d{1,2}\s*[.:)]?$/.test(rText(n)) ? 'q' : '';
    if (n.tagName !== 'P') return '';
    var t = rText(n);
    if (!t) return '';
    var kids = kidsOf(n), first = kids[0];
    var fb = first && first.nodeType === 1 && /^(B|STRONG)$/.test(first.tagName) ? first : null;
    var sole = kids.length === 1 && first.nodeType === 1 ? first.tagName : '';
    if (n.querySelector(':scope > hr') && t.length <= 90) return 'div';
    if (fb && /^Q\s?\d{1,2}\s*[.:)]?$/.test(rText(fb))) return 'q';
    if (!fb && /^Q\s?\d{1,2}\s*[.:)]\s/.test(t) && /\?$/.test(t)) return 'q';   // « Q2. … ? » sans gras
    if (fb && /^\d{1,2}\s*[.)]$/.test(rText(fb)) && t.length > rText(fb).length + 2) return 'num';
    if (/^(Évaluation|Evaluation|Assessment)(\s+consolidée|\s+consolidated)?\s*:/i.test(t)) return 'eval';
    if (/^(Constat|Finding|Réponse|Answer)\s*:/i.test(t) || /^[-–]\s*Perspective\b/i.test(t)) return 'qa';
    if ((sole === 'B' || sole === 'STRONG') && t.length <= 90) return 'head';
    if (fb && /:\s*$/.test(rText(fb)) && rText(fb).length <= 48 && t.length > rText(fb).length + 2) return 'field';
    if ((sole === 'I' || sole === 'EM') && t.length <= 140) return 'sub';
    return 'p';
  }
  function readTone(n) {
    var t = n.textContent || '';
    return /✅/.test(t) ? 'ppme-r-ok' : /❌/.test(t) ? 'ppme-r-ko' : /⚠/.test(t) ? 'ppme-r-warn' : 'ppme-r-neutral';
  }
  function readCard(nodes, kind) {
    nodes.forEach(function (n, x) {
      n.classList.add('ppme-r-c', kind);
      if (!x) n.classList.add('ppme-r-c1');
      if (x === nodes.length - 1) n.classList.add('ppme-r-cz');
      var k = readKind(n);
      if (k && k !== 'p') n.classList.add('ppme-r-' + k);
      if (k === 'eval') n.classList.add(readTone(n));
    });
  }
  function composeFlow(box) {
    var kids = Array.prototype.filter.call(box.children, function (c) { return !c.classList.contains('ppme-ui'); });
    var kinds = kids.map(readKind);
    var list = function (j) { return j < kids.length && /^(UL|OL)$/.test(kids[j].tagName); };
    // « <p><hr/><b>Annexe — piste d'audit</b><hr/></p> » : le navigateur ferme le paragraphe devant
    // le filet, l'intitulé se retrouve seul entre deux filets — un séparateur, dessiné d'un seul trait
    kids.forEach(function (n, x) {
      var before = kids[x - 1], after = kids[x + 1];
      if (/^(B|STRONG)$/.test(n.tagName) && before && before.tagName === 'HR' && after && after.tagName === 'HR'
          && rText(n).length <= 90) {
        n.classList.add('ppme-r-divb');
        before.classList.add('ppme-r-hr'); after.classList.add('ppme-r-hr');
      }
    });
    for (var i = 0; i < kids.length;) {
      var n = kids[i], k = kinds[i], j;
      if (k === 'q') {                                     // Q1 · Constat · Évaluation : une carte
        j = i + 1;
        while (j < kids.length && (kinds[j] === 'qa' || kinds[j] === 'eval' || list(j)
               || (kinds[j] === 'p' && (kinds[j - 1] === 'qa' || kinds[j - 1] === 'q')))) {
          j++;
          if (kinds[j - 1] === 'eval') break;
        }
        readCard(kids.slice(i, j), 'ppme-r-qacard');
        i = j;
        continue;
      }
      if (k === 'field' || (n.tagName === 'H4' && kinds[i + 1] === 'field')) {
        j = n.tagName === 'H4' ? i + 1 : i;               // l'intertitre devient la tête de la carte
        var fields = 0;
        while (j < kids.length && (kinds[j] === 'field' || (fields && (kinds[j] === 'p' || list(j))))) {
          if (kinds[j] === 'field') fields++;
          j++;
        }
        if (fields >= 2) { readCard(kids.slice(i, j), 'ppme-r-fields'); i = j; continue; }
      }
      if (k === 'head') {                                   // un intitulé suivi de son texte : une carte titrée
        j = i + 1;
        while (j < kids.length && (kinds[j] === 'p' || kinds[j] === 'field' || list(j))) j++;
        if (j > i + 1) { readCard(kids.slice(i, j), 'ppme-r-titled'); i = j; continue; }
        n.classList.add('ppme-r-head');
      } else if (k === 'sub' || k === 'div' || k === 'eval' || k === 'num' || k === 'field') {
        n.classList.add('ppme-r-' + k);
        if (k === 'eval') n.classList.add(readTone(n));
      }
      i++;
    }
  }
  function clearReading() {
    document.body.classList.remove('ppme-read');
    Array.prototype.forEach.call(area.querySelectorAll('.ppme-r-vchead, .ppme-r-vcdeshead'), vcPlain);
    vcStages = [];
    Array.prototype.forEach.call(area.querySelectorAll('[class*="ppme-r-"]'), function (n) {
      Array.prototype.slice.call(n.classList).forEach(function (c) { if (c.indexOf('ppme-r-') === 0) n.classList.remove(c); });
      if (!n.classList.length) n.removeAttribute('class');
    });
    sections().forEach(function (sec) { sec.style.removeProperty('--ppme-kicker'); });
  }
  function composeReading() {
    clearReading();
    injectCss();
    var num = 0;
    sections().forEach(function (sec) {
      if (sec.offsetParent === null && !READER) return;     // une section masquée ne compte pas
      num++;
      var fam = FAMILY.filter(function (f) { return sec.id.indexOf(f[0]) === 0 || sec.id.indexOf(f[0]) >= 0; })[0];
      var label = fam ? fam[en ? 2 : 1] : (en ? 'Analysis' : 'Analyse');
      if (!editorial) sec.style.setProperty('--ppme-kicker', JSON.stringify((num < 10 ? '0' : '') + num + '  ·  ' + label.toUpperCase()));
      composeFlow(sec);
      Array.prototype.forEach.call(sec.querySelectorAll(FLOWS), composeFlow);
      if (sec.id.indexOf('value-chain') === 0) composeValueChain(sec);
    });
    document.body.classList.add('ppme-read');
  }
  /* ── 19/10 — la chaîne de valeur (Antoine) : « beaucoup trop de scroll pour dérouler toutes ces
   * étapes ; mettre en haut le Top 3 des positions stratégiques, puis le détail des étapes en dessous,
   * chacune s'ouvrant et se fermant » ; et des intertitres (Activités clés, Synthèse de l'étape…)
   * lisibles. Les intertitres se lisent partout ; le reste en lecture seulement : le Top 3 passe devant
   * par l'ordre CSS (aucun nœud déplacé), chaque « Étape N — … » se replie sur son titre et son score,
   * un clic l'ouvre. À l'édition, la section reste dans l'ordre du document ; depuis le 22/10
   * (Alexandre : « réduire / agrandir le détail de chaque étape ne marche plus ») les étapes s'y
   * replient aussi, par le chevron, le titre restant modifiable. */
  var VC_TOP = /^top\s*3\b/i, VC_DESC = /^(description des [ée]tapes|value chain stage)/i;
  var VC_STAGE = /^(?:[ée]tape|stage|step)\s*\d+\s*[—–:-]/i;
  var vcOpen = {}, vcStages = [];
  function vcPlain(n) { ['role', 'tabindex', 'aria-expanded'].forEach(function (a) { n.removeAttribute(a); }); }
  function vcButton(n, open) {
    n.setAttribute('role', 'button');
    n.setAttribute('tabindex', '0');
    n.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function paintStage(st) {
    var open = !!vcOpen[st.key];
    st.head.classList.add('ppme-r-vchead');
    st.head.classList.toggle('ppme-r-vcopen', open);
    vcButton(st.head, open);
    st.body.forEach(function (n) {
      n.classList.add('ppme-r-vcbody');
      n.classList.toggle('ppme-r-vcshut', !open && n !== st.score);
    });
    if (st.score) st.score.classList.add('ppme-r-vcscore');
  }
  function paintDescHead() {
    var h = area.querySelector('.ppme-r-vcdeshead');
    if (!h) return;
    var all = vcStages.length && vcStages.every(function (st) { return vcOpen[st.key]; });
    h.classList.toggle('ppme-r-vcall', !!all);
    vcButton(h, all);
  }
  // « Étape N — … » puis tout ce qui suit jusqu'à l'étape suivante, un filet ou un titre de partie
  function collectStages(nodes, out) {
    var cur = null;
    nodes.forEach(function (n) {
      if (n.tagName === 'H4' && !n.querySelector('.vc-rank') && VC_STAGE.test(rText(n))) {
        cur = { head: n, body: [], score: null, key: rText(n) };
        out.push(cur);
      } else if (/^(H2|H3|HR)$/.test(n.tagName)) {
        cur = null;
      } else if (cur) {
        cur.body.push(n);
        if (!cur.score && (n.classList.contains('score-row') || /^(score strat[ée]gique|strategic score)/i.test(rText(n)))) cur.score = n;
      } else if (n.tagName === 'DIV' && n.querySelector(':scope > h4')) {
        collectStages(Array.prototype.slice.call(n.children), out);   // le mémo éclair : les étapes dans un bloc
      }
    });
  }
  function composeValueChain(sec) {
    // les intertitres en chasse fixe 11 px (« Activités clés », « Défensibilité (7.5/10) »…) et les
    // pastilles des critères ; pas les cartes des acteurs, qui ont leur propre mise en page
    var own = function (n) { return !n.closest('[class*="battlefield"], details'); };
    Array.prototype.forEach.call(sec.querySelectorAll('div.vc-label, div[style*="DM Mono"], div[style*="monospace"]'), function (n) {
      if (own(n) && !n.classList.contains('score-row') && n.children.length <= 2 && rText(n).length <= 80) n.classList.add('ppme-r-vcsub');
    });
    Array.prototype.forEach.call(sec.querySelectorAll('div'), function (n) {
      var kids = n.children;
      if (kids.length && own(n) && Array.prototype.every.call(kids, function (k) { return k.tagName === 'SPAN' && /border/.test(k.getAttribute('style') || ''); })) {
        n.classList.add('ppme-r-vcchips');
      }
    });
    var desc = Array.prototype.filter.call(sec.querySelectorAll('h3'), function (h) { return VC_DESC.test(rText(h)); })[0];
    if (!desc) return;
    var flow = desc.parentNode;
    var kids = Array.prototype.filter.call(flow.children, function (c) { return !c.classList.contains('ppme-ui'); });
    var top = kids.filter(function (h) { return h.tagName === 'H3' && VC_TOP.test(rText(h)); })[0];
    // un texte nu dans le conteneur serait une boîte anonyme que l'ordre CSS ne place pas : on ne réordonne pas
    var bare = Array.prototype.some.call(flow.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); });
    var reorder = doc.reading && top && !bare, group = '', descKids = [];   // à l'édition, l'ordre du document
    if (reorder) flow.classList.add('ppme-r-vcflow');
    kids.forEach(function (n) {
      if (n.tagName === 'H3') group = n === top ? 'top' : n === desc ? 'desc' : 'rest';
      if (group === 'desc') descKids.push(n);
      if (reorder) n.classList.add(group === 'top' ? 'ppme-r-vctop' : group === 'desc' ? 'ppme-r-vcdesc' : group ? 'ppme-r-vcrest' : 'ppme-r-vcpre');
    });
    var stages = [];
    collectStages(descKids, stages);
    if (!stages.length) return;
    vcStages = vcStages.concat(stages);
    stages.forEach(paintStage);
    desc.classList.add('ppme-r-vcdeshead');
    paintDescHead();
  }
  function toggleStage(head) {
    if (head.classList.contains('ppme-r-vcdeshead')) {
      var all = vcStages.every(function (st) { return vcOpen[st.key]; });
      vcStages.forEach(function (st) { vcOpen[st.key] = !all; paintStage(st); });
    } else {
      var st = vcStages.filter(function (s) { return s.head === head; })[0];
      if (!st) return;
      vcOpen[st.key] = !vcOpen[st.key];
      paintStage(st);
    }
    paintDescHead();
  }
  area.addEventListener('click', function (e) {
    var head = e.target.closest && e.target.closest('.ppme-r-vchead, .ppme-r-vcdeshead');
    if (!head || e.target.closest('a')) return;
    // à l'édition, le titre reste modifiable : seul le chevron (le bord droit) replie l'étape
    if (!doc.reading && (!head.classList.contains('ppme-r-vchead')
        || e.clientX < head.getBoundingClientRect().right - 44)) return;
    if (!doc.reading) e.preventDefault();
    toggleStage(head);
  });
  area.addEventListener('keydown', function (e) {
    if (!doc.reading || (e.key !== 'Enter' && e.key !== ' ')) return;
    var head = e.target.closest && e.target.closest('.ppme-r-vchead, .ppme-r-vcdeshead');
    if (!head || head !== e.target) return;
    e.preventDefault();
    toggleStage(head);
  });
  // chaque changement du contenu (frappe, Entrée, bloc déplacé, annuler, version rechargée…) recompose
  // la page : un paragraphe né d'un Entrée hérite des classes de son voisin, la passe suivante les remet
  // d'aplomb. Seuls les classes et le surtitre bougent (des attributs, que l'observateur ne suit pas).
  var readWatch = window.MutationObserver ? new MutationObserver(function (list) {
    if (!document.body.classList.contains('ppme-read')) return;
    var mine = list.every(function (m) {
      var t = m.target.nodeType === 1 ? m.target : m.target.parentElement;
      return !t || !!t.closest('.ppme-ui');
    });
    if (mine) return;
    clearTimeout(doc.readT);
    doc.readT = setTimeout(composeReading, 250);
  }) : null;
  if (readWatch) readWatch.observe(area, { childList: true, characterData: true, subtree: true });
  function refreshReader(initial) {
    if (readerPending || readerPrinting || (!initial && document.hidden)) return Promise.resolve();
    readerPending = true;
    return syncLatest().then(function () { startReader(); }).finally(function () { readerPending = false; });
  }

  /* ── l'équipe du fonds : le mémo est un DOSSIER, modifiable comme celui du cockpit (10/10, v8) ──
   * Ouvert d'office, sans passer par le panneau Stan. Tout le texte des sections se modifie ;
   * chaque bloc se déplace, se duplique ou se retire (outils au survol, glisser ⋮⋮, Alt+↑/↓) ;
   * les sections se réordonnent, s'ajoutent, se suppriment et sortent du PDF depuis le contenu
   * du dossier. Graphiques, carte mentale et styles d'origine sont des ÎLOTS : le serveur les
   * remet tels quels (route /document). Annuler / rétablir couvre tout ; l'enregistrement est
   * automatique, chaque enregistrement est une version (groupées par séance dans l'historique). */
  var D = en ? {
    bar: 'Memo editing', rail: 'Dossier contents', railHint: 'Ticked = in the PDF · drag ⋮⋮ to reorder · click to jump',
    cover: 'Cover page', addSection: '＋ Add a section', addAfter: 'Add a section after',
    bold: 'Bold (Ctrl+B)', italic: 'Italic (Ctrl+I)', list: 'Bulleted list', listLbl: 'List',
    heading: 'Heading (click again to go back to text)', headingLbl: 'Heading', link: 'Link', linkAsk: 'Link URL (https://…)',
    note: 'Note', noteHint: 'Add a team note after the current block', section: 'Section', sectionHint: 'Add a section after the current one',
    removeSec: 'Remove section', removeSecHint: 'Take the current section out of the PDF (it stays in the memo)', putBack: 'Put back in the PDF',
    undo: 'Undo (Ctrl+Z)', redo: 'Redo (Ctrl+Y)', save: 'Save', saveHint: 'Save now (Ctrl+S) — saving is automatic',
    preview: '👁 Preview', previewHint: 'See the memo as your readers see it', backToEdit: '✏️ Edit',
    pdf: '📄 Format & export as PDF', pdfHint: 'The committee pack, laid out as an A4 PDF: cover page, contents, then the ticked sections in this order (Ctrl+P)',
    pdfBusy: '⏳ Formatting the PDF…', pdfMaking: 'Formatting the committee pack… (a few seconds, up to a minute for a long memo)',
    pdfReady: 'Committee pack downloaded.', pdfUnsaved: 'Committee pack downloaded — your last changes were not saved yet, it shows the last saved version.',
    pdfFailed: 'The PDF could not be formatted.', pdfPrint: 'Print from the browser', pdfOpen: 'Open the PDF',
    login: '🔑 Sign in', loginHint: 'Sign in to your Proplace account to edit the memo',
    signedIn: 'Signed in', signOut: 'Sign out', signOutHint: 'Sign out of your Proplace account on this browser',
    auto: 'Autosave on', dirty: 'Changes…', saving: 'Saving…', savedAt: function (n, h) { return '✓ Saved · v' + n + (h ? ' · ' + h : ''); },
    err: '⚠ Not saved — retry', conflictSt: '⚠ Changed elsewhere', where: 'Put the cursor in the memo first.',
    noteTitle: '📝 Team note', notePh: 'Write your note here…', newTitle: 'New section', newText: 'Write here…',
    moveUp: 'Move up', moveDown: 'Move down', dup: 'Duplicate', remove: 'Remove', drag: 'Drag to move', noteAfter: 'Team note after',
    handle: 'This block: drag to move it, click for actions', handleFin: 'This line: drag to move it, click for actions',
    removed: 'Removed.', undoBtn: 'Undo', secOff: function (t) { return '« ' + t + ' » is out of the PDF.'; },
    more: 'More', rename: 'Rename', deleteSec: 'Delete the section',
    deleteAsk: function (t) { return 'Delete the section « ' + t + ' » from the memo? It stays in the versions.'; },
    deleted: function (t) { return 'Section « ' + t + ' » deleted.'; }, top: 'Move to the top', up: 'Move up', down: 'Move down',
    reading: 'Preview — the memo as your readers see it.', island: 'Chart or code from the original memo: it can be moved or removed, not edited here.',
    conflict: function (who, what) { return who + ' changed ' + what + ' in the meantime.'; }, plan: 'the outline of the memo',
    theirs: 'Take their version', mine: 'Keep mine', open: '↗ Open', editLink: '✎ Edit', unlink: '✕ Unlink',
versionsHint: 'All versions: Stan panel, History tab', leave: 'Changes are still being saved.', outline: 'Outline',
    image: 'Image', imageHint: 'Insert an image — or paste it (Ctrl+V), or drop it into the memo', video: 'Video', videoHint: 'Embed a YouTube, Vimeo or Loom video',
    imgFile: '🖼 From your computer…', imgUrl: '🔗 From a web address…', imgUrlAsk: 'Image address (https://…)', imgTip: 'Tip: Ctrl+V pastes a copied image',
    videoAsk: 'Video address (YouTube, Vimeo or Loom)', videoBad: 'This address is not a YouTube, Vimeo or Loom video.', videoEmbed: '▶ Embed the video',
    videoPasted: 'Video link pasted.', videoOn: '▶ Watch on ', uploading: 'Uploading the image…', uploadErr: 'Image not uploaded: ',
    notImage: 'This file is not an image (PNG, JPEG, GIF, WebP).', tooBig: 'Image too large (20 MB max).',
    zoom: '⤢ Enlarge', zoomHint: 'See the image full screen (double-click)', alignLeft: 'Image on the left, text wraps on the right',
    alignCenter: 'Image centred, text below', alignRight: 'Image on the right, text wraps on the left',
    sideLeft: 'Put the image on the left of the text', sideRight: 'Put the image on the right of the text', sizeTo: function (s) { return 'Width: ' + s + ' %'; },
    crop: '✂ Crop', cropHint: 'Crop: drag the edges, move the frame', cropOk: '✓ Apply', cropNone: 'No crop', cropCancel: 'Cancel',
    caption: 'Caption', captionHint: 'Add or remove a caption', captionPh: 'Caption…', reset: 'Original size and framing', removeMedia: 'Remove',
    resizeHint: 'Drag to enlarge or shrink — the text takes the room'
  } : {
    bar: 'Édition du mémo', rail: 'Contenu du dossier', railHint: 'Cochée = dans le PDF · glissez ⋮⋮ pour réordonner · cliquez pour y aller',
    cover: 'Page de garde', addSection: '＋ Ajouter une section', addAfter: 'Ajouter une section après',
    bold: 'Gras (Ctrl+B)', italic: 'Italique (Ctrl+I)', list: 'Liste à puces', listLbl: 'Liste',
    heading: 'Intertitre (cliquez à nouveau pour revenir au texte)', headingLbl: 'Titre', link: 'Lien', linkAsk: 'Adresse du lien (https://…)',
    note: 'Note', noteHint: 'Ajouter une note de l’équipe après le bloc en cours', section: 'Section', sectionHint: 'Ajouter une section après celle en cours',
    removeSec: 'Retirer la section', removeSecHint: 'Sortir la section en cours du PDF (elle reste dans le mémo)', putBack: 'Remettre dans le PDF',
    undo: 'Annuler (Ctrl+Z)', redo: 'Rétablir (Ctrl+Y)', save: 'Enregistrer', saveHint: 'Enregistrer maintenant (Ctrl+S) — l’enregistrement est automatique',
    preview: '👁 Aperçu', previewHint: 'Voir le mémo tel que le lisent vos lecteurs', backToEdit: '✏️ Modifier',
    pdf: '📄 Mettre en forme et exporter en PDF', pdfHint: 'Le dossier comité mis en page en PDF A4 : page de garde, sommaire, puis les sections cochées dans cet ordre (Ctrl+P)',
    pdfBusy: '⏳ Mise en forme du PDF…', pdfMaking: 'Mise en forme du dossier comité… (quelques secondes, jusqu’à une minute pour un long mémo)',
    pdfReady: 'Dossier comité téléchargé.', pdfUnsaved: 'Dossier comité téléchargé — vos dernières modifications n’étaient pas encore enregistrées : il montre la dernière version enregistrée.',
    pdfFailed: 'La mise en forme du PDF a échoué.', pdfPrint: 'Imprimer depuis le navigateur', pdfOpen: 'Ouvrir le PDF',
    login: '🔑 Se connecter', loginHint: 'Connectez-vous à votre compte Proplace pour modifier le mémo',
    signedIn: 'Connecté', signOut: 'Se déconnecter', signOutHint: 'Vous déconnecter de votre compte Proplace sur ce navigateur',
    auto: 'Enregistrement automatique', dirty: 'Modifications…', saving: 'Enregistrement…', savedAt: function (n, h) { return '✓ Enregistré · v' + n + (h ? ' · ' + h : ''); },
    err: '⚠ Non enregistré — réessayer', conflictSt: '⚠ Modifié ailleurs', where: 'Placez d’abord le curseur dans le mémo.',
    noteTitle: '📝 Note de l’équipe', notePh: 'Écrivez ici votre note…', newTitle: 'Nouvelle section', newText: 'Écrivez ici…',
    moveUp: 'Monter', moveDown: 'Descendre', dup: 'Dupliquer', remove: 'Retirer', drag: 'Glisser pour déplacer', noteAfter: 'Note de l’équipe après',
    handle: 'Ce bloc : glissez pour le déplacer, cliquez pour les actions', handleFin: 'Cette ligne : glissez pour la déplacer, cliquez pour les actions',
    removed: 'Retiré.', undoBtn: 'Annuler', secOff: function (t) { return '« ' + t + ' » est sortie du PDF.'; },
    more: 'Plus', rename: 'Renommer', deleteSec: 'Supprimer la section',
    deleteAsk: function (t) { return 'Supprimer la section « ' + t + ' » du mémo ? Elle reste dans les versions.'; },
    deleted: function (t) { return 'Section « ' + t + ' » supprimée.'; }, top: 'Mettre en premier', up: 'Monter', down: 'Descendre',
    reading: 'Aperçu — le mémo tel que le lisent vos lecteurs.', island: 'Graphique ou code du mémo d’origine : il se déplace ou se retire, il ne se modifie pas ici.',
    conflict: function (who, what) { return who + ' a modifié ' + what + ' entre-temps.'; }, plan: 'le plan du mémo',
    theirs: 'Prendre sa version', mine: 'Garder la mienne', open: '↗ Ouvrir', editLink: '✎ Modifier', unlink: '✕ Retirer le lien',
versionsHint: 'Toutes les versions : panneau Stan, onglet Historique', leave: 'Des modifications sont encore en cours d’enregistrement.', outline: 'Plan',
    image: 'Image', imageHint: 'Insérer une image — ou collez-la (Ctrl+V), ou glissez-la dans le mémo', video: 'Vidéo', videoHint: 'Intégrer une vidéo YouTube, Vimeo ou Loom',
    imgFile: '🖼 Depuis l’ordinateur…', imgUrl: '🔗 Depuis une adresse web…', imgUrlAsk: 'Adresse de l’image (https://…)', imgTip: 'Astuce : Ctrl+V colle une image copiée',
    videoAsk: 'Adresse de la vidéo (YouTube, Vimeo ou Loom)', videoBad: 'Cette adresse n’est pas une vidéo YouTube, Vimeo ou Loom.', videoEmbed: '▶ Intégrer la vidéo',
    videoPasted: 'Lien vidéo collé.', videoOn: '▶ Voir sur ', uploading: 'Envoi de l’image…', uploadErr: 'Image non envoyée : ',
    notImage: 'Ce fichier n’est pas une image (PNG, JPEG, GIF, WebP).', tooBig: 'Image trop lourde (20 Mo au plus).',
    zoom: '⤢ Agrandir', zoomHint: 'Voir l’image en plein écran (double-clic)', alignLeft: 'Image à gauche, texte autour à droite',
    alignCenter: 'Image centrée, texte dessous', alignRight: 'Image à droite, texte autour à gauche',
    sideLeft: 'Mettre l’image à gauche du texte', sideRight: 'Mettre l’image à droite du texte', sizeTo: function (s) { return 'Largeur : ' + s + ' %'; },
    crop: '✂ Recadrer', cropHint: 'Recadrer : tirez les bords, déplacez le cadre', cropOk: '✓ Valider', cropNone: 'Sans recadrage', cropCancel: 'Annuler',
    caption: 'Légende', captionHint: 'Ajouter ou retirer une légende', captionPh: 'Légende…', reset: 'Taille et cadrage d’origine', removeMedia: 'Retirer',
    resizeHint: 'Tirez pour agrandir ou réduire — le texte prend la place'
  };
  var BLOC = ['[data-pp-island]', '.pp-team-note', '.table-container', '.memo-table-fallback', 'table', '.swot-item', '.sg-box',
    '.neg-gauge', '.neg-verdict', '.neg-args', '.disclaimer-box', '.takeaway-box', '.angle-deep-dive', '.scen-logic-grid',
    '.battlefield-legend', '.quadrant-intro', '.score-row', '.ws-box', '.strat-inv-box', '.text-block', 'figure', 'details',
    'p', 'ul', 'ol', 'h3', 'h4', 'h5', 'pre', 'blockquote', 'img', 'hr'].join(', ');
  var FIN = 'tr, li';
  var QUIET = 'script, style, template, noscript, link, meta';
  var WRAP = '.table-container, .memo-table-fallback, figure, .img-col';
  var DEFAULT_OFF = ['due-diligence', 'portfolio-management'];
  // 11/10 — la fiche contact d'un mémo éclair (« Comment contacter … », emails et LinkedIn J0, J10…)
  // se modifie comme une section ; elle reste en tête (ni déplacée, ni supprimée). Clé serveur « contact ».
  var CONTACT = 'ppme-contact';
  var NOTE_STYLE = 'margin:14px 0;padding:12px 16px;border-left:4px solid #E0A526;background:#FFF8E8;border-radius:10px';
  var doc = { on: false, reading: false, loading: false, hashes: {}, order: [], print: {}, printBase: {}, saved: {},
    touched: {}, history: [], future: [], typing: null, busy: false, timer: 0, since: 0, saving: null, again: false,
    session: rid(), state: 'idle', bar: null, rail: null, tools: null, finTools: null, box: null, finBox: null,
    dropLine: null, hover: null, drag: null, railDrag: '', menu: null, linkPop: null, poll: 0, hideT: 0 };

  function rid() {
    var s = '';
    while (s.length < 8) s += Math.random().toString(36).slice(2);
    return s.slice(0, 8);
  }
  function copy(o) { return JSON.parse(JSON.stringify(o || {})); }
  function byId(id) {
    var n = id ? document.getElementById(id) : null;
    return n && (n.classList.contains('section-container') || id === CONTACT) && area.contains(n) ? n : null;
  }
  function secOf(node) {
    var n = node && (node.nodeType === 1 ? node : node.parentElement);
    var sec = n && n.closest ? n.closest('.section-container[id], #' + CONTACT) : null;
    return sec && area.contains(sec) ? sec : null;
  }
  function order() { return sections().map(function (s) { return s.id; }); }
  function titleOf(sec) {
    if (editorial && sec && sec.getAttribute('data-pp-title')) return sec.getAttribute('data-pp-title');
    var t = sec && sec.querySelector('.section-title, h2');
    return t ? t.textContent.replace(/\s+/g, ' ').trim() : (sec ? sec.id : '');
  }
  function contactCard() {
    var h = document.getElementById('fiche-contact');
    var card = h && area.contains(h) ? h : null;
    while (card && card.parentElement !== area) card = card.parentElement;
    return card;
  }
  function inPdf(id) { return doc.print[id] !== false; }
  function caretEl() {
    var sel = window.getSelection();
    var n = sel && sel.rangeCount ? sel.anchorNode : null;
    return n ? (n.nodeType === 1 ? n : n.parentElement) : null;
  }
  function englobant(b, sec) {
    while (b.parentElement && b.parentElement !== sec && b.parentElement.children.length === 1 && b.parentElement.matches(WRAP)) b = b.parentElement;
    return b;
  }
  // un îlot dans une ligne de texte (le lien « cliquant ici › » qui ouvre Stan) : le bloc, c'est
  // le paragraphe qui le contient ; un îlot qui occupe sa ligne (la carte mentale) est un bloc
  function islandBlock(island, sec) {
    var outer = island.parentElement && island.parentElement.closest(BLOC);
    var inline = /^inline/.test(window.getComputedStyle(island).display);
    return inline && outer && outer !== sec && sec.contains(outer) ? englobant(outer, sec) : island;
  }
  function blockOf(node, sec) {
    var b = node && node.closest ? node.closest(BLOC) : null;
    if (!b || !sec.contains(b) || b === sec) return null;
    var island = b.closest('[data-pp-island]');
    if (island && sec.contains(island)) return islandBlock(island, sec);
    return englobant(b, sec);
  }
  function finOf(node, sec) {
    var f = node && node.closest ? node.closest(FIN) : null;
    return f && sec.contains(f) && !f.closest('[data-pp-island]') ? f : null;
  }
  function selectText(node) {
    if (!node) return;
    var host = secOf(node);
    if (host) host.focus({ preventScroll: true });
    var r = document.createRange();
    r.selectNodeContents(node);
    var s = window.getSelection();
    s.removeAllRanges();
    s.addRange(r);
  }
  function flash(node) {
    if (!node || !node.classList) return;
    node.classList.add('ppme-flash');
    setTimeout(function () { node.classList.remove('ppme-flash'); }, 900);
  }
  // _base.css garde les règles de l'ancien éditeur public sur [contenteditable] (cadre vert,
  // fond jaune, gras neutralisés) : retirées de la feuille, la mise en forme du mémo reste intacte
  function dropLegacyEditorStyles() {
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      var rules;
      try { rules = sheet.cssRules; } catch (_) { return; }
      for (var i = rules.length - 1; i >= 0; i--) {
        var sel = rules[i].selectorText || '';
        if (sel.indexOf('contenteditable') >= 0 && sel.indexOf('ppme') < 0) {
          try { sheet.deleteRule(i); } catch (_) { /* feuille en lecture seule */ }
        }
      }
    });
  }

  /* ouvrir, fermer */
  function startEditor() {
    if (READER || !state.role || state.preview || doc.loading) return Promise.resolve(false);
    doc.loading = true;
    return api('/document').then(function (j) {
      doc.loading = false;
      if (!j.ok || typeof j.content_area !== 'string') return false;
      var y = window.scrollY;
      hideTools();
      var same = (pageVersion() || 1) === j.n;
      swapArea(j.content_area, same ? Array.prototype.slice.call(area.querySelectorAll('.markmap')) : null);
      setPageVersion(j.n);
      state.head = j;
      doc.hashes = j.hashes || {};
      doc.contactHash = typeof j.contact_hash === 'string' ? j.contact_hash : null;
      doc.order = j.order || [];
      doc.print = copy(j.print);
      doc.printBase = copy(j.print);
      doc.touched = {};
      doc.history = [];
      doc.future = [];
      doc.typing = null;
      if (j.nav) replaceNav(j.nav);
      enterEditing();
      window.scrollTo(0, y);
      renderMemoBox();
      tellCockpit(j);
      return true;
    }).catch(function () { doc.loading = false; return false; });
  }
  function enterEditing() {
    if (READER) return;
    doc.on = true;
    dropLegacyEditorStyles();
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (_) { /* navigateur ancien */ }
    try { document.execCommand('enableObjectResizing', false, false); } catch (_) { /* Firefox : nos poignées, pas les siennes */ }
    document.body.classList.add('ppme-editing');
    sections().forEach(prepareSection);
    var card = contactCard();
    if (card && doc.contactHash != null && card.hasAttribute('data-ct-card') && (!card.id || card.id === CONTACT)) {
      card.id = CONTACT;
      prepareSection(card);
    }
    doc.saved = {};
    sections().forEach(function (sec) { doc.saved[sec.id] = serialize(sec); });
    if (byId(CONTACT)) doc.saved[CONTACT] = serialize(byId(CONTACT));
    buildBar();
    renderRail();
    applyPrintMarks();
    setReading(doc.reading, true);
    status(doc.state === 'error' ? 'error' : 'idle');
    if (!doc.poll) doc.poll = setInterval(poll, 45000);
  }
  function stopEditor() {
    if (!doc.on) return;
    unselectMedia();
    doc.on = false;
    hideTools();
    closeMenu();
    document.body.classList.remove('ppme-editing', 'ppme-reading');
    sections().forEach(function (sec) { sec.removeAttribute('contenteditable'); });
    if (byId(CONTACT)) byId(CONTACT).removeAttribute('contenteditable');
    if (doc.bar && doc.bar.parentNode) doc.bar.parentNode.removeChild(doc.bar);
    if (doc.rail) doc.rail.hidden = true;
  }
  function prepareSection(sec) {
    sec.setAttribute('contenteditable', doc.reading ? 'false' : 'true');
    sec.setAttribute('spellcheck', 'true');
    Array.prototype.forEach.call(sec.querySelectorAll('[data-pp-island]'), function (n) {
      n.setAttribute('contenteditable', 'false');
      if (!n.matches(QUIET)) n.setAttribute('title', D.island);
    });
    // 22/10 (Alexandre) — les cartes repliables (acteurs de la chaîne de valeur, entreprises par
    // quadrant, scénarios, quantification des synergies) restent repliées à l'édition aussi : un clic
    // sur leur titre les ouvre (Chrome les déplie dans un contenteditable). Elles se ré-enregistrent
    // repliées (serialize).
    Array.prototype.forEach.call(sec.querySelectorAll('details:not([open])'), function (d) {
      d.setAttribute('data-ppme-closed', '1');
    });
    prepareMedia(sec);
  }
  // ce que le serveur reçoit : le contenu de la section, chaque îlot réduit à son repère
  function serialize(sec) {
    var c = sec.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('.ppme-human-review, .ppme-gesture'), function (n) { n.remove(); });
    Array.prototype.forEach.call(c.querySelectorAll('[data-pp-island]'), function (n) {
      if (!n.parentNode) return;
      var mark = document.createElement('span');
      mark.setAttribute('data-pp-island', n.getAttribute('data-pp-island'));
      n.parentNode.replaceChild(mark, n);
    });
    Array.prototype.forEach.call(c.querySelectorAll('[data-ppme-closed]'), function (d) {
      d.removeAttribute('open');
      d.removeAttribute('data-ppme-closed');
    });
    Array.prototype.forEach.call(c.querySelectorAll('.ppme-r-vchead, .ppme-r-vcdeshead'), vcPlain);
    Array.prototype.forEach.call(c.querySelectorAll('*'), function (n) {
      n.removeAttribute('contenteditable');
      n.removeAttribute('spellcheck');
      n.removeAttribute('draggable');
      if (n.classList && n.classList.length) {
        Array.prototype.slice.call(n.classList).forEach(function (k) { if (k.indexOf('ppme-') === 0) n.classList.remove(k); });
        if (!n.classList.length) n.removeAttribute('class');
      }
    });
    return c.innerHTML;
  }
  function fillSection(sec, html) {
    sec.innerHTML = html;
    replayScripts(sec);
    prepareSection(sec);
  }

  /* annuler, rétablir : des instantanés (le contenu des sections touchées, les îlots gardés
   * vivants, et le plan) — la frappe, la mise en forme, les blocs et les sections */
  function cloneSection(sec) {
    var frag = document.createDocumentFragment();
    Array.prototype.forEach.call(sec.childNodes, function (n) { frag.appendChild(n.cloneNode(true)); });
    var live = sec.querySelectorAll('[data-pp-island]'), copies = frag.querySelectorAll('[data-pp-island]');
    var keep = [];
    Array.prototype.forEach.call(copies, function (c, i) {
      if (!c.parentNode) return;
      keep.push(live[i]);
      c.parentNode.replaceChild(document.createComment('ppme-i:' + (keep.length - 1)), c);
    });
    return { frag: frag, islands: keep };
  }
  function restoreSection(sec, saved) {
    var frag = saved.frag.cloneNode(true);
    var marks = [], walker = document.createTreeWalker(frag, NodeFilter.SHOW_COMMENT);
    while (walker.nextNode()) if (/^ppme-i:\d+$/.test(walker.currentNode.data)) marks.push(walker.currentNode);
    marks.forEach(function (m) {
      var node = saved.islands[+m.data.slice(7)];
      if (node) m.parentNode.replaceChild(node, m); else m.parentNode.removeChild(m);
    });
    while (sec.firstChild) sec.removeChild(sec.firstChild);
    sec.appendChild(frag);
  }
  function snap(sids) {
    var s = { order: order(), nodes: {}, print: copy(doc.print), content: {} };
    sections().forEach(function (sec) { s.nodes[sec.id] = sec; });
    (sids || []).forEach(function (sid) { var sec = byId(sid); if (sec) { s.nodes[sid] = sec; s.content[sid] = cloneSection(sec); } });
    return s;
  }
  function applySnap(s) {
    unselectMedia();
    Object.keys(s.content).forEach(function (sid) { if (s.nodes[sid]) restoreSection(s.nodes[sid], s.content[sid]); });
    arrange(s.order.map(function (sid) { return s.nodes[sid]; }).filter(Boolean));
    doc.print = copy(s.print);
    Object.keys(s.content).forEach(function (sid) { doc.touched[sid] = true; });
    hideTools();
    afterChange();
  }
  // les sections dans cet ordre, aux places des sections (ce qui les sépare reste où il est)
  function arrange(list) {
    var cur = sections();
    if (cur.length === list.length && cur.every(function (s, i) { return s === list[i]; })) return;
    var slots = cur.map(function (sec) { var m = document.createComment('ppme-slot'); sec.parentNode.insertBefore(m, sec); return m; });
    cur.forEach(function (sec) { sec.parentNode.removeChild(sec); });
    var prev = null;
    list.forEach(function (sec, i) {
      if (i < slots.length) slots[i].parentNode.insertBefore(sec, slots[i]);
      else if (prev) prev.parentNode.insertBefore(sec, prev.nextSibling);
      else area.appendChild(sec);
      prev = sec;
    });
    slots.forEach(function (m) { m.parentNode.removeChild(m); });
  }
  function remember(entry) {
    doc.history.push(entry);
    if (doc.history.length > 60) doc.history.shift();
    doc.future = [];
    updateBar();
  }
  function openTyping(sec) {
    if (doc.typing && doc.typing.sid === sec.id) { clearTimeout(doc.typing.timer); return; }
    closeTyping();
    doc.typing = { sid: sec.id, before: snap([sec.id]), timer: 0 };
  }
  function closeTyping() {
    var t = doc.typing;
    if (!t) return;
    doc.typing = null;
    clearTimeout(t.timer);
    if (byId(t.sid)) remember({ before: t.before, after: snap([t.sid]) });
  }
  // une opération annulable : l'état avant, l'opération, l'état après
  function change(sids, fn) {
    if (READER) return;
    closeTyping();
    var before = snap(sids);
    doc.busy = true;
    try { fn(); } finally { doc.busy = false; }
    remember({ before: before, after: snap(sids) });
    (sids || []).forEach(function (sid) { doc.touched[sid] = true; });
    afterChange();
  }
  function afterChange() {
    applyPrintMarks();
    renderRail();
    scheduleSave();
    updateBar();
    if (doc.sel) placeMedia();
  }
  function undo() {
    closeTyping();
    var h = doc.history.pop();
    if (!h) return;
    doc.future.push(h);
    applySnap(h.before);
  }
  function redo() {
    closeTyping();
    var h = doc.future.pop();
    if (!h) return;
    doc.history.push(h);
    applySnap(h.after);
  }

  /* enregistrer : une version par enregistrement, sur la dernière version (route /document) */
  function structureChanged() {
    var ids = order();
    var mine = ids.filter(function (sid) { return sid in doc.hashes; });
    var theirs = doc.order.filter(function (sid) { return ids.indexOf(sid) >= 0; });
    return mine.join('|') !== theirs.join('|') || ids.some(function (sid) { return !(sid in doc.hashes); })
      || Object.keys(doc.hashes).some(function (sid) { return ids.indexOf(sid) < 0; });
  }
  function payload() {
    var ids = order(), n = 0;
    var p = { session: doc.session, known: doc.hashes, sections: {}, added: {}, removed: {} };
    sections().forEach(function (sec) {
      if (!(sec.id in doc.hashes)) { p.added[sec.id] = { html: serialize(sec) }; n++; return; }
      if (!doc.touched[sec.id]) return;
      var html = serialize(sec);
      if (html !== doc.saved[sec.id]) { p.sections[sec.id] = { html: html, base: doc.hashes[sec.id] }; n++; }
    });
    Object.keys(doc.hashes).forEach(function (sid) { if (ids.indexOf(sid) < 0) { p.removed[sid] = doc.hashes[sid]; n++; } });
    if (structureChanged()) { p.order = ids; p.order_base = doc.order; n++; }
    var card = byId(CONTACT);
    if (card && doc.touched[CONTACT]) {
      var ch = serialize(card);
      if (ch !== doc.saved[CONTACT]) { p.contact = { html: ch, base: doc.contactHash }; n++; }
    }
    if (doc.contactHash != null) p.known_contact = doc.contactHash;
    var pr = {};
    Object.keys(doc.print).forEach(function (id) { if (doc.print[id] !== doc.printBase[id]) pr[id] = doc.print[id]; });
    if (Object.keys(pr).length) { p.print = pr; n++; }
    return n ? p : null;
  }
  function scheduleSave(delay) {
    if (!doc.on) return;
    clearTimeout(doc.timer);
    if (!doc.since) doc.since = Date.now();
    // 2 s après la dernière modification, au plus tard 15 s après la première
    var wait = Math.max(0, Math.min(delay == null ? 2000 : delay, 15000 - (Date.now() - doc.since)));
    doc.timer = setTimeout(save, wait);
    if (!doc.saving) status('dirty');
  }
  function save(flush) {
    if (READER) return Promise.resolve(true);
    clearTimeout(doc.timer);
    if (!doc.on) return Promise.resolve(true);
    if (doc.cropping) {
      if (flush !== true) { doc.timer = setTimeout(save, 1500); return Promise.resolve(true); }
      endCrop(false);
    }
    closeTyping();
    if (doc.saving) { doc.again = true; return doc.saving; }
    var p = payload();
    doc.since = 0;
    if (!p) { if (doc.state !== 'error' && doc.state !== 'conflict') status('idle'); return Promise.resolve(true); }
    var sent = {}, touched = doc.touched;
    Object.keys(p.sections).forEach(function (k) { sent[k] = p.sections[k].html; });
    Object.keys(p.added).forEach(function (k) { sent[k] = p.added[k].html; });
    if (p.contact) sent[CONTACT] = p.contact.html;
    doc.touched = {};
    status('saving');
    doc.saving = api('/document', 'POST', p).then(function (j) {
      doc.saving = null;
      if (j.ok) {
        Object.keys(sent).forEach(function (k) { doc.saved[k] = sent[k]; });
        adoptServer(j);
        status('saved');
      } else {
        Object.keys(touched).forEach(function (k) { doc.touched[k] = true; });
        if (j.status === 409 && j.conflict) onConflict(j);
        else status('error', j.detail || j.error || j.status);
      }
      if (doc.again) { doc.again = false; scheduleSave(300); }
      return !!j.ok;
    }).catch(function (e) {
      doc.saving = null;
      Object.keys(touched).forEach(function (k) { doc.touched[k] = true; });
      status('error', e);
      return false;
    });
    return doc.saving;
  }
  // l'état du serveur après un enregistrement (ou une resynchronisation)
  function tellCockpit(h) {
    var origin = cockpitOrigin();
    if (!origin || !h || !h.n) return;
    try {
      window.parent.postMessage({ type: 'proplace:memo:saved', record: record, n: h.n, by: h.by || '', at: h.at || '', kind: h.kind || '' }, origin);
    } catch (_) { /* fenêtre parente fermée */ }
  }
  function adoptServer(j) {
    state.head = j;
    setPageVersion(j.n);
    tellCockpit(j);
    doc.hashes = j.hashes || doc.hashes;
    doc.order = j.order || doc.order;
    adoptContact(j);
    Object.keys(j.print || {}).forEach(function (id) {
      if (doc.print[id] === doc.printBase[id] || !(id in doc.print)) doc.print[id] = j.print[id];
    });
    doc.printBase = copy(j.print);
    mergeChanged(j.changed || {});
    if (j.nav) replaceNav(j.nav);
    applyPrintMarks();
    renderRail();
    updateBar();
    renderMemoBox();
  }
  // la fiche contact : son empreinte, et ce qu'un autre membre y a changé (hors de mes modifications)
  function adoptContact(j) {
    if (typeof j.contact_hash === 'string') doc.contactHash = j.contact_hash;
    var card = byId(CONTACT);
    if (card && typeof j.contact_changed === 'string' && !doc.touched[CONTACT]) {
      fillSection(card, j.contact_changed);
      doc.saved[CONTACT] = serialize(card);
    }
  }
  // ce qu'un autre membre de l'équipe a changé entre-temps (hors de mes modifications en cours)
  function mergeChanged(changed) {
    var created = {};
    Object.keys(changed).forEach(function (sid) {
      var sec = byId(sid);
      if (sec && doc.touched[sid]) return;
      if (!sec) { sec = el('div', { class: 'section-container', id: sid }); created[sid] = sec; }
      fillSection(sec, changed[sid]);
      doc.saved[sid] = serialize(sec);
    });
    var pendingPlan = structureChanged() && !Object.keys(created).length;
    if (!pendingPlan || Object.keys(created).length) {
      var mineAdded = sections().filter(function (s) { return !(s.id in doc.hashes); });
      var list = doc.order.map(function (sid) { return byId(sid) || created[sid]; }).filter(Boolean);
      mineAdded.forEach(function (s) { if (list.indexOf(s) < 0) list.push(s); });
      if (!pendingPlan) arrange(list);
    }
  }
  function onConflict(j) {
    status('conflict');
    var names = (j.sections || []).map(function (sid) {
      var sec = byId(sid === 'contact' ? CONTACT : sid);
      return '« ' + (sec ? titleOf(sec) : sid) + ' »';
    });
    var what = names.length ? names.join(', ') : D.plan;
    toast(D.conflict(shortWho(j.head && j.head.by), what), [
      { label: D.theirs, run: function () { takeTheirs(j); } },
      { label: D.mine, run: function () { keepMine(j); } }
    ]);
  }
  function takeTheirs(j) {
    if (j.structure) { startEditor(); return; }
    if ((j.sections || []).indexOf('contact') >= 0) {
      delete doc.touched[CONTACT];
      adoptContact(j);
    }
    (j.sections || []).filter(function (sid) { return sid !== 'contact'; }).forEach(function (sid) {
      var sec = byId(sid), html = (j.changed || {})[sid];
      delete doc.touched[sid];
      if (sec && html != null) { fillSection(sec, html); doc.saved[sid] = serialize(sec); }
      else if (sec) sec.parentNode.removeChild(sec);
      if (j.hashes && sid in j.hashes) doc.hashes[sid] = j.hashes[sid]; else delete doc.hashes[sid];
    });
    doc.history = [];
    doc.future = [];
    afterChange();
    save();
  }
  function keepMine(j) {
    (j.sections || []).forEach(function (sid) { if (j.hashes && sid in j.hashes) doc.hashes[sid] = j.hashes[sid]; });
    if (typeof j.contact_hash === 'string') doc.contactHash = j.contact_hash;
    if (j.structure && j.order) doc.order = j.order;
    save();
  }
  function poll() {
    if (!doc.on || document.hidden || doc.saving) return;
    api('/head').then(function (h) {
      if (!h.ok || !state.head || h.n === state.head.n) return;
      if (payload()) { save(); return; }
      var known = { known: doc.hashes, session: doc.session };
      if (doc.contactHash != null) known.known_contact = doc.contactHash;
      api('/document', 'POST', known).then(function (j) { if (j.ok) adoptServer(j); });
    }).catch(function () {});
  }
  // 11/10 — « Mettre en forme et exporter en PDF » : le serveur met le dossier comité en page
  // (ReportLab, le système des fiches de Maximum Insurance : page de garde, sommaire, composants
  // dessinés) et la page le télécharge. L'impression du navigateur reste le recours : lecteur hors
  // de l'équipe, ou service indisponible.
  var pdfJob = null;
  // le dossier comité mis en forme par le serveur → { url (adresse locale du fichier), saved }
  function pdfFile() {
    var saved = true;
    var wait = doc.on && !doc.reading ? save(true) : Promise.resolve(true);
    return Promise.resolve(wait).then(function (ok) {
      saved = ok !== false;
      var headers = authHeaders({});
      return fetch(API + '/pdf?lang=' + VIEW_LANG + (state.preview ? '&n=' + state.preview : ''), { headers: headers, credentials: 'omit' });
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.blob();
    }).then(function (blob) {
      if (!blob || blob.size < 800) throw new Error('PDF vide');
      var url = URL.createObjectURL(blob);
      setTimeout(function () { URL.revokeObjectURL(url); }, 600000);
      return { url: url, saved: saved };
    });
  }
  function downloadPdf(url) {
    var a = el('a', { href: url, download: pdfName() + '.pdf' });
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  /* 11/11 (Antoine) — « Mémo rédigé (PDF) » du mail de fin de mémo (?pdf=1) : la page s'ouvre sur cette
   * fenêtre, qui présente le dossier ; il se met en forme au clic, puis se télécharge ou s'ouvre depuis la
   * fenêtre même. Le lien du mail visait le PDF du serveur en direct : une erreur brute à l'écran. */
  var PK = en ? {
    title: 'Written memo (PDF)',
    intro: 'The written investment memo, laid out for your committee: cover page, contents, every part of the memo and its sources — as an A4 PDF.',
    note: 'Ready in a few seconds (up to a minute for a long memo).',
    go: '⬇ Generate the PDF', making: 'Formatting the committee pack…',
    ready: 'Your PDF is ready: the download has started.', download: '⬇ Download', open: 'Open',
    retry: 'Retry', cancel: 'Cancel', close: 'Close'
  } : {
    title: 'Mémo rédigé (PDF)',
    intro: 'Le mémo d’investissement rédigé, mis en page pour votre comité : page de garde, sommaire, chaque partie du mémo et ses sources — en PDF A4.',
    note: 'Prêt en quelques secondes (jusqu’à une minute pour un long mémo).',
    go: '⬇ Générer le PDF', making: 'Mise en forme du dossier comité…',
    ready: 'Votre PDF est prêt : le téléchargement a démarré.', download: '⬇ Télécharger', open: 'Ouvrir',
    retry: 'Réessayer', cancel: 'Annuler', close: 'Fermer'
  };
  var pdfAsk = null;
  function askPdf() {
    unselectMedia();
    if (editorial) { exportPdf(); return; }
    if (!pdfAsk) buildPdfDialog();
    pdfAsk.back.hidden = false;
    pdfStage(pdfAsk.busy ? 'making' : pdfAsk.file ? 'ready' : 'ask');
  }
  function closePdfDialog() { if (pdfAsk) { clearInterval(pdfAsk.timer); pdfAsk.back.hidden = true; } }
  function buildPdfDialog() {
    var back = el('div', { class: 'ppme-ui ppme-dlg-back' });
    var box = el('div', { class: 'ppme-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ppme-pdf-t' });
    var x = el('button', { type: 'button', class: 'ppme-dlg-x', 'aria-label': PK.close }, '×');
    x.onclick = closePdfDialog;
    box.appendChild(x);
    box.appendChild(el('h2', { id: 'ppme-pdf-t' }, '📄 ' + PK.title));
    box.appendChild(el('p', { class: 'ppme-dlg-intro' }, PK.intro));
    var note = el('p', { class: 'ppme-dlg-cost' }, PK.note);
    var run = el('div', { class: 'ppme-dlg-run', role: 'status' });
    var err = el('p', { class: 'ppme-dlg-err', role: 'alert' });
    var act = el('div', { class: 'ppme-dlg-act' });
    [note, run, err, act].forEach(function (n) { box.appendChild(n); });
    back.appendChild(box);
    back.addEventListener('mousedown', function (e) { if (e.target === back) closePdfDialog(); });
    back.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePdfDialog(); });
    document.body.appendChild(back);
    pdfAsk = { back: back, note: note, run: run, err: err, act: act, file: null, busy: false, timer: 0, t0: 0 };
  }
  function pdfAction(label, run, main) {
    var b = el('button', { type: 'button', class: main ? 'ppme-dlg-go' : 'ppme-dlg-cancel' }, label);
    b.onclick = run;
    pdfAsk.act.appendChild(b);
    return b;
  }
  function pdfStage(stage) {
    var d = pdfAsk;
    clearInterval(d.timer);
    d.act.innerHTML = '';
    d.run.innerHTML = '';
    d.note.hidden = stage !== 'ask';
    d.run.hidden = stage !== 'making' && stage !== 'ready';
    d.err.hidden = stage !== 'error';
    if (stage === 'ask') {
      pdfAction(PK.cancel, closePdfDialog);
      var go = pdfAction(PK.go, makeAskedPdf, true);
      setTimeout(function () { try { go.focus(); } catch (_) { /* fenêtre fermée */ } }, 0);
    } else if (stage === 'making') {
      d.run.appendChild(el('span', { class: 'ppme-spin', 'aria-hidden': 'true' }));
      d.run.appendChild(el('span', { class: 'ppme-dlg-step' }, PK.making));
      var t = el('span', { class: 'ppme-dlg-time' }, Math.round((Date.now() - d.t0) / 1000) + ' s');
      d.run.appendChild(t);
      d.timer = setInterval(function () { t.textContent = Math.round((Date.now() - d.t0) / 1000) + ' s'; }, 1000);
      pdfAction(PK.close, closePdfDialog);
    } else if (stage === 'ready') {
      d.run.appendChild(el('span', {}, '✓ ' + (d.file.saved ? PK.ready : D.pdfUnsaved)));
      pdfAction(PK.open, function () { window.open(d.file.url, '_blank', 'noopener'); });
      pdfAction(PK.download, function () { downloadPdf(d.file.url); }, true);
    } else {
      d.err.textContent = D.pdfFailed;
      pdfAction(D.pdfPrint, function () { closePdfDialog(); printPack(); });
      pdfAction(PK.retry, makeAskedPdf, true);
    }
  }
  function makeAskedPdf() {
    var d = pdfAsk;
    if (d.busy) return;
    d.busy = true;
    d.t0 = Date.now();
    pdfStage('making');
    pdfFile().then(function (f) {
      d.file = f;
      d.busy = false;
      // fermée pendant la mise en forme : rien ne part ; la rouvrir propose le fichier
      if (d.back.hidden) return;
      downloadPdf(f.url);
      pdfStage('ready');
    }).catch(function () {
      d.busy = false;
      if (!d.back.hidden) pdfStage('error');
    });
  }
  // les boutons PDF : la barre du mémo et l'en-tête du poste de travail Stan, même effet, même attente
  function pdfButtons() {
    return Array.prototype.slice.call(document.querySelectorAll('.ppme-dbar .ppme-pdf, .ppj-head-btn[data-head="pdf"]'));
  }
  // un message qui reste tant que le travail dure (la mise en forme prend 10 à 30 s), puis le résultat
  function progress(text) {
    var old = document.querySelector('.ppme-toast');
    if (old) old.remove();
    var box = el('div', { class: 'ppme-toast ppme-toast-wait', role: 'status', 'aria-live': 'polite' });
    box.appendChild(el('span', { class: 'ppme-spin', 'aria-hidden': 'true' }));
    var msg = el('span', {}, text);
    box.appendChild(msg);
    document.body.appendChild(box);
    var t0 = Date.now();
    var timer = setInterval(function () { msg.textContent = text + ' · ' + Math.round((Date.now() - t0) / 1000) + ' s'; }, 1000);
    return { done: function (final, actions) { clearInterval(timer); box.remove(); toast(final, actions); } };
  }
  function exportPdf() {
    unselectMedia();
    if (editorial) { if (editorial.exportBridge) editorialExport('a4'); else printPack(); return; }
    // 28/10 (Antoine) — l'aperçu du cockpit sans session (téléphone, lien /cibles, profund.vc)
    // ouvrait l'impression du navigateur : il reçoit le vrai dossier comité, comme tout lecteur
    // (le serveur sert la dernière version à tout lecteur ; l'impression reste le recours).
    if (pdfJob) return;
    var btns = pdfButtons();
    var labels = btns.map(function (b) { return b.textContent; });
    btns.forEach(function (b) {
      b.setAttribute('aria-busy', 'true');
      b.textContent = doc.barLevel && b.hasAttribute('data-l0') ? '⏳ PDF…' : D.pdfBusy;
    });
    var note = progress(D.pdfMaking);
    pdfJob = pdfFile().then(function (f) {
      downloadPdf(f.url);
      // le fichier part au téléchargement ; s'il n'arrive pas (téléchargements bloqués), il s'ouvre ici
      note.done(f.saved ? D.pdfReady : D.pdfUnsaved, [{ label: D.pdfOpen, run: function () { window.open(f.url, '_blank', 'noopener'); } }]);
    }).catch(function () {
      note.done(D.pdfFailed, [{ label: D.pdfPrint, run: printPack }]);
    }).then(function () {
      btns.forEach(function (b, i) {
        b.removeAttribute('aria-busy');
        if (b.hasAttribute('data-l0')) applyLabel(b); else b.textContent = labels[i];
      });
      pdfJob = null;
    });
  }
  /* ── 11/10 — Synthétiser le mémo en deck pour le comité d'investissement ─────────────────────
   * Trois comités, trois façons de raconter le dossier et de montrer les chiffres (VC, LBO,
   * acquéreur stratégique). Sonnet 5.5 rédige en fond (≈ 30 s), le serveur retire tout chiffre absent
   * du mémo, met en page en 16:9 et garde le deck par version et par comité (re-téléchargement gratuit). */
  var K = en ? {
    btn: '🎞 Summarise as a deck', hint: 'The investment committee deck (VC, LBO or strategic acquirer), drawn from the memo — 16:9 PDF',
    title: 'Summarise the memo as a committee deck',
    intro: 'The slides that matter to your committee, with the numbers presented the way it expects them. Nothing is made up: every figure comes from the memo (otherwise it is removed).',
    modes: { vc: ['VC committee', 'Team, market, traction, unit economics, valuation and expected return (MOIC, IRR)'],
             lbo: ['LBO committee', 'Cash flow, EBITDA and margins, entry multiple, leverage, value creation, low / base / high returns'],
             strategic: ['Strategic acquirer committee', 'Strategic fit, quantified synergies, standalone vs synergy value, maximum price, integration'] },
    suggested: 'suggested for this memo', ready: 'ready', loading: 'Loading…',
    cost: function (eur) { return 'Written by Sonnet 5.5 · about €' + eur + ' · 1 to 2 minutes. Once made, a deck downloads again for free.'; },
    go: function (eur) { return 'Generate the deck (~€' + eur + ')'; }, download: '⬇ Download the deck', cancel: 'Cancel', close: 'Close',
    steps: { queued: 'Starting…', writing: 'Sonnet 5.5 is writing the slides…', layout: 'Laying out the slides…' },
    failed: 'The summary failed: ', retry: 'Retry', done: 'Committee deck downloaded.', background: 'The deck keeps being prepared: it will download when ready.',
    file: function (mode, name, n) { return K.modes[mode][0] + ' deck — ' + name + (n ? ' — v' + n : ''); }
  } : {
    btn: '🎞 Synthétiser en deck', hint: 'Le deck du comité d’investissement (VC, LBO ou acquéreur stratégique), tiré du mémo — PDF 16:9',
    title: 'Synthétiser le mémo en deck pour le comité',
    intro: 'Les diapositives qui comptent pour votre comité, avec les chiffres présentés comme il les attend. Rien n’est inventé : chaque chiffre vient du mémo (sinon il est retiré).',
    modes: { vc: ['Comité VC', 'Équipe, marché, traction, économie unitaire, valorisation et retour attendu (MOIC, TRI)'],
             lbo: ['Comité LBO', 'Cash-flow, EBITDA et marges, multiple d’entrée, levier, création de valeur, rendements bas / central / haut'],
             strategic: ['Comité acquéreur stratégique', 'Adéquation stratégique, synergies chiffrées, valeur standalone et avec synergies, prix maximum, intégration'] },
    suggested: 'conseillé pour ce mémo', ready: 'déjà prêt', loading: 'Chargement…',
    cost: function (eur) { return 'Rédigé par Sonnet 5.5 · environ ' + eur + ' € · 1 à 2 minutes. Une fois fait, le deck se retélécharge gratuitement.'; },
    go: function (eur) { return 'Générer le deck (~' + eur + ' €)'; }, download: '⬇ Télécharger le deck', cancel: 'Annuler', close: 'Fermer',
    steps: { queued: 'Démarrage…', writing: 'Sonnet 5.5 rédige les diapositives…', layout: 'Mise en page des diapositives…' },
    failed: 'La synthèse a échoué : ', retry: 'Réessayer', done: 'Deck du comité téléchargé.', background: 'Le deck continue de se préparer : il se téléchargera dès qu’il sera prêt.',
    file: function (mode, name, n) { return 'Deck ' + K.modes[mode][0] + ' — ' + name + (n ? ' — v' + n : ''); }
  };
  /* 13/11 (Antoine) — le 2-pager : tout le dossier en quelques pages A4 pour un lecteur pressé, l'avis humain
   * par-dessus le verdict. Même fenêtre que le deck (choix du comité, rédaction en fond, re-téléchargement
   * gratuit), sous /pager ; son PDF se remet en page à la demande, avec l'avis humain du moment. Ni « Stan »,
   * ni « Proplace », ni « Alexandre » dans ces libellés : la fenêtre est hors de la zone nettoyée en marque blanche. */
  var PG = en ? {
    btn: '📑 2-pager', hint: 'The committee 2-pager (VC, LBO or strategic acquirer), the whole file on a few A4 pages: verdict, key figures, SWOT, then the human opinion — PDF',
    title: 'Summarise the memo as a 2-pager',
    intro: 'The whole file on a few A4 pages for a reader in a hurry: sourced key figures, the thread of the memo, SWOT, reasoning and verdict, then the human opinion. Nothing is made up: only figures the memo backs with a source are put forward; the financial model’s calculations are not.',
    modes: { vc: ['VC committee', 'Committee view: funding, growth drivers, exit routes'],
             lbo: ['LBO committee', 'Committee view: profitability, cash conversion, debt capacity'],
             strategic: ['Strategic acquirer committee', 'Committee view: nature of the synergies, integration, price logic'] },
    suggested: 'suggested for this memo', ready: 'ready', loading: 'Loading…',
    cost: function (eur) { return 'Written by Sonnet 5.5, then checked against the sources · about €' + eur + ' · 2 to 3 minutes. Once made, a 2-pager downloads again for free.'; },
    go: function (eur) { return 'Generate the 2-pager (~€' + eur + ')'; }, download: '⬇ Download the 2-pager', downloading: 'Preparing the PDF…', cancel: 'Cancel', close: 'Close',
    human: { validated: '✓ The validated human opinion is in the 2-pager.', pending: 'The human opinion is not validated yet: the 2-pager says so and invites the reader to discuss the file.' },
    steps: { queued: 'Starting…', writing: 'Sonnet 5.5 is writing the 2-pager…', reading: 'Checking it against the sources…', layout: 'Laying out the pages…' },
    failed: 'The summary failed: ', retry: 'Retry', done: '2-pager downloaded.', background: 'The 2-pager keeps being prepared: it will download when ready.',
    file: function (mode, name, n) { return PG.modes[mode][0] + ' 2-pager — ' + name + (n ? ' — v' + n : ''); }
  } : {
    btn: '📑 2-pager', hint: 'Le 2-pager du comité (VC, LBO ou acquéreur stratégique), tout le dossier en quelques pages A4\u00a0: verdict, chiffres clés, SWOT, puis l’avis humain — PDF',
    title: 'Synthétiser le mémo en 2-pager',
    intro: 'Tout le dossier en quelques pages A4 pour un lecteur pressé\u00a0: chiffres clés sourcés, fil du mémo, SWOT, raisonnement et verdict, puis l’avis humain. Rien n’est inventé\u00a0: seuls les chiffres que le mémo appuie sur une source sont mis en avant, pas les calculs du modèle financier.',
    modes: { vc: ['Comité VC', 'Lecture du comité\u00a0: financement, moteurs de croissance, voies de sortie'],
             lbo: ['Comité LBO', 'Lecture du comité\u00a0: rentabilité, conversion en cash, capacité d’endettement'],
             strategic: ['Comité acquéreur stratégique', 'Lecture du comité\u00a0: nature des synergies, intégration, logique de prix'] },
    suggested: 'conseillé pour ce mémo', ready: 'déjà prêt', loading: 'Chargement…',
    cost: function (eur) { return 'Rédigé par Sonnet 5.5, puis relu contre les sources · environ ' + eur + '\u00a0€ · 2 à 3 minutes. Une fois fait, le 2-pager se retélécharge gratuitement.'; },
    go: function (eur) { return 'Générer le 2-pager (~' + eur + '\u00a0€)'; }, download: '⬇ Télécharger le 2-pager', downloading: 'Préparation du PDF…', cancel: 'Annuler', close: 'Fermer',
    human: { validated: '✓ L’avis humain validé figure dans le 2-pager.', pending: 'L’avis humain n’est pas encore validé\u00a0: le 2-pager l’indique et invite à en discuter.' },
    steps: { queued: 'Démarrage…', writing: 'Sonnet 5.5 rédige le 2-pager…', reading: 'Relecture contre les sources…', layout: 'Mise en page…' },
    failed: 'La synthèse a échoué\u00a0: ', retry: 'Réessayer', done: '2-pager téléchargé.', background: 'Le 2-pager continue de se préparer\u00a0: il se téléchargera dès qu’il sera prêt.',
    file: function (mode, name, n) { return '2-pager ' + PG.modes[mode][0] + ' — ' + name + (n ? ' — v' + n : ''); }
  };
  function euros(v) { var s = (Number(v) || 0.15).toFixed(2); return en ? s : s.replace('.', ','); }
  function memoName() {
    var named = document.querySelector('.sidebar-company-name');
    return String(state.company || ctx.name || ctx.company_name || (named && named.textContent) || '').trim();
  }
  /* 13/11 — une seule fenêtre de synthèse pour le deck et le 2-pager : mêmes étapes (choix du comité,
   * rédaction en fond, téléchargement), mêmes routes sous /<kind> (…, /runs/<rid>, /pdf), chacun ses
   * libellés K. Le deck garde son comportement et son DOM d'origine (id ppme-dlg-t, radios ppme-deck-mode). */
  function synthDialog(kind, K, icon) {
    var syn = { dlg: null, info: null, mode: '', run: null, timer: 0, human: null };
    var titleId = kind === 'deck' ? 'ppme-dlg-t' : 'ppme-' + kind + '-t';
    function open() {
      unselectMedia();
      if (editorial) return;
      // 28/10 — même règle que le PDF : le lecteur sans session synthétise la dernière version
      // (le serveur borne les nouvelles synthèses des lecteurs non connectés et le dit lui-même).
      if (!syn.dlg) build();
      syn.dlg.hidden = false;
      syn.err.hidden = true;
      if (syn.run) { showRun(); return; }
      syn.list.innerHTML = '';
      syn.list.appendChild(el('p', { class: 'ppme-dlg-wait' }, K.loading));
      syn.go.disabled = true;
      if (syn.human) syn.human.hidden = true;
      api('/' + kind + '?lang=' + VIEW_LANG + (state.preview ? '&n=' + state.preview : '')).then(function (j) {
        if (!j.ok) throw new Error(j.detail || j.error || j.status);
        syn.info = j;
        if ((j.running || []).length) {
          var r = j.running[0];
          syn.run = { rid: r.run_id, mode: r.mode, n: r.n, t0: Date.now() };
          showRun();
          poll();
          return;
        }
        if (!syn.mode || (j.modes || []).indexOf(syn.mode) < 0) syn.mode = j.suggested || 'vc';
        renderModes();
      }).catch(function (e) { fail(e); });
    }
    function build() {
      var back = el('div', { class: 'ppme-ui ppme-dlg-back' });
      var box = el('div', { class: 'ppme-dlg', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId });
      var x = el('button', { type: 'button', class: 'ppme-dlg-x', 'aria-label': K.close }, '×');
      x.onclick = close;
      box.appendChild(x);
      box.appendChild(el('h2', { id: titleId }, icon + ' ' + K.title));
      box.appendChild(el('p', { class: 'ppme-dlg-intro' }, K.intro));
      syn.list = el('div', { class: 'ppme-dlg-modes', role: 'radiogroup', 'aria-label': K.title });
      box.appendChild(syn.list);
      syn.cost = el('p', { class: 'ppme-dlg-cost' });
      box.appendChild(syn.cost);
      if (K.human) {                         // le 2-pager dit si l'avis humain validé y figure déjà
        syn.human = el('p', { class: 'ppme-dlg-cost ppme-dlg-human' });
        syn.human.hidden = true;
        box.appendChild(syn.human);
      }
      syn.progress = el('div', { class: 'ppme-dlg-run', role: 'status' });
      syn.progress.hidden = true;
      box.appendChild(syn.progress);
      syn.err = el('p', { class: 'ppme-dlg-err', role: 'alert' });
      syn.err.hidden = true;
      box.appendChild(syn.err);
      var act = el('div', { class: 'ppme-dlg-act' });
      var cancel = el('button', { type: 'button', class: 'ppme-dlg-cancel' }, K.cancel);
      cancel.onclick = close;
      syn.go = el('button', { type: 'button', class: 'ppme-dlg-go' });
      syn.go.onclick = start;
      act.appendChild(cancel);
      act.appendChild(syn.go);
      box.appendChild(act);
      back.appendChild(box);
      back.addEventListener('mousedown', function (e) { if (e.target === back) close(); });
      back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      document.body.appendChild(back);
      syn.dlg = back;
    }
    function renderModes() {
      var j = syn.info || {};
      syn.list.innerHTML = '';
      (j.modes || ['vc', 'lbo', 'strategic']).forEach(function (m) {
        var on = m === syn.mode;
        var lab = el('label', { class: 'ppme-dlg-mode' + (on ? ' is-on' : '') });
        var r = el('input', { type: 'radio', name: 'ppme-' + kind + '-mode', value: m });
        r.checked = on;
        r.onchange = function () { syn.mode = m; renderModes(); };
        lab.appendChild(r);
        var txt = el('span', { class: 'ppme-dlg-mtxt' });
        var head = el('span', { class: 'ppme-dlg-mhead' });
        head.appendChild(el('b', {}, K.modes[m][0]));
        if (m === j.suggested) head.appendChild(el('span', { class: 'ppme-dlg-tag' }, K.suggested));
        if ((j.ready || {})[m]) head.appendChild(el('span', { class: 'ppme-dlg-tag ok' }, '✓ ' + K.ready));
        txt.appendChild(head);
        txt.appendChild(el('small', {}, K.modes[m][1]));
        lab.appendChild(txt);
        syn.list.appendChild(lab);
      });
      var ready = (j.ready || {})[syn.mode];
      syn.cost.textContent = K.cost(euros(j.cost_eur));
      syn.cost.hidden = !!ready;
      if (syn.human) {
        syn.human.textContent = K.human[j.human] || '';
        syn.human.hidden = !syn.human.textContent;
      }
      syn.progress.hidden = true;
      syn.list.hidden = false;
      syn.go.disabled = false;
      syn.go.textContent = ready ? K.download : K.go(euros(j.cost_eur));
      setTimeout(function () { var c = syn.list.querySelector('input:checked'); if (c) c.focus(); }, 0);
    }
    function start() {
      var mode = syn.mode, j = syn.info || {};
      syn.err.hidden = true;
      if ((j.ready || {})[mode]) { download(mode, j.n); return; }
      syn.go.disabled = true;
      var wait = doc.on && !doc.reading ? save(true) : Promise.resolve(true);
      Promise.resolve(wait).then(function () {
        return api('/' + kind, 'POST', state.preview ? { mode: mode, n: state.preview, lang: VIEW_LANG } : { mode: mode, lang: VIEW_LANG });
      }).then(function (r) {
        if (!r.ok) throw new Error(r.detail || r.error || r.status);
        if (r.ready) { download(mode, r.n); return; }
        syn.run = { rid: r.run_id, mode: mode, n: r.n, t0: Date.now(), step: 'queued' };
        showRun();
        poll();
      }).catch(function (e) { syn.go.disabled = false; fail(e); });
    }
    function showRun() {
      var run = syn.run;
      if (!run || !syn.dlg) return;
      syn.list.hidden = true;
      syn.cost.hidden = true;
      if (syn.human) syn.human.hidden = true;
      syn.progress.hidden = false;
      syn.progress.innerHTML = '';
      syn.progress.appendChild(el('span', { class: 'ppme-spin', 'aria-hidden': 'true' }));
      var t = el('span', { class: 'ppme-dlg-step' }, (K.modes[run.mode] || [''])[0] + ' — ' + (K.steps[run.step] || K.steps.queued));
      syn.progress.appendChild(t);
      syn.progress.appendChild(el('span', { class: 'ppme-dlg-time' }, Math.round((Date.now() - run.t0) / 1000) + ' s'));
      syn.go.disabled = true;
      syn.go.textContent = K.steps[run.step] || K.steps.queued;
    }
    function poll() {
      clearTimeout(syn.timer);
      var run = syn.run;
      if (!run) return;
      syn.timer = setTimeout(function () {
        api('/' + kind + '/runs/' + run.rid).then(function (s) {
          if (syn.run !== run) return;
          if (!s.ok) throw new Error(s.detail || s.error || s.status);
          if (s.state === 'done') { syn.run = null; download(run.mode, run.n); return; }
          if (s.state === 'error') { syn.run = null; throw new Error(s.error || 'erreur'); }
          run.step = s.step || run.step;
          showRun();
          poll();
        }).catch(function (e) {
          var msg = String((e && e.message) || '');
          if (syn.run === run && (e instanceof TypeError || /^(5\d\d|0|429)$/.test(msg))) { poll(); return; }   // un hoquet réseau : on réessaie
          syn.run = null;
          fail(e, true);
        });
      }, 2500);
    }
    function download(mode, n) {
      var headers = authHeaders({});
      // le PDF du 2-pager se remet en page à la demande (quelques secondes) : le bouton attend, sans double clic
      if (K.downloading) { syn.go.disabled = true; syn.go.textContent = K.downloading; }
      fetch(API + '/' + kind + '/pdf?mode=' + encodeURIComponent(mode) + '&lang=' + VIEW_LANG + (n ? '&n=' + n : ''), { headers: headers, credentials: 'omit' })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
        .then(function (blob) {
          var url = URL.createObjectURL(blob);
          var a = el('a', { href: url, download: K.file(mode, memoName(), n).replace(/[\\/:*?"<>|]+/g, ' ') + '.pdf' });
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
          if (syn.info) { syn.info.ready = syn.info.ready || {}; syn.info.ready[mode] = true; }
          close(true);
          toast(K.done);
        }).catch(function (e) { fail(e); });
    }
    function fail(e, again) {
      if (!syn.dlg || syn.dlg.hidden) { toast(K.failed + String((e && e.message) || e), again ? [{ label: K.retry, run: open }] : null); return; }
      syn.progress.hidden = true;
      syn.err.hidden = false;
      syn.err.textContent = K.failed + String((e && e.message) || e);
      if (!state.role && /connect/i.test(String((e && e.message) || ''))) {    // une synthèse neuve : la connexion
        var b = el('button', { type: 'button', class: 'ppme-dlg-login' }, D.login);
        b.onclick = function () { close(true); login(); };
        syn.err.appendChild(document.createTextNode(' '));
        syn.err.appendChild(b);
      }
      if (syn.info) renderModes();
      syn.go.disabled = false;
      syn.go.textContent = K.retry;
    }
    function close(done) {
      if (!syn.dlg) return;
      syn.dlg.hidden = true;
      if (syn.run && done !== true) toast(K.background);
    }
    return { open: open, close: close };
  }
  var deckSynth = synthDialog('deck', K, '🎞');
  var pagerSynth = synthDialog('pager', PG, '📑');
  function openDeck() {
    unselectMedia();
    if (editorial) {
      var decks = (editorial.decks || []).filter(function (item) { return /^https:\/\//.test(String(item.url || '')); });
      var download = function (url) {
        var link = el('a', { href: url, target: '_blank', rel: 'noopener', download: '' });
        document.body.appendChild(link); link.click(); link.remove();
      };
      if (decks.length === 1) download(decks[0].url);
      else if (decks.length > 1) {
        var choices = decks.map(function (item) { return [item.label, function () { download(item.url); }]; });
        if (editorial.exportBridge) choices.push([en ? 'Both decks (ZIP)' : 'Les deux (ZIP)', function () { editorialExport('decks'); }]);
        openMenu(choices, doc.bar.querySelector('[data-cmd="deck"]'));
      }
      return;
    }
    deckSynth.open();
  }
  // le 2-pager n'existe pas pour un édito (aucune API) : ni bouton, ni fenêtre
  function openPager() { pagerSynth.open(); }
  /* ── 16/10 — les modèles de mémo du fonds (option de l'offre Entreprise) ─────────────────────
   * « Enregistrer en tant que template » (Antoine) : le plan de ce mémo — sections, ordre, titres,
   * cases du PDF — devient un modèle du fonds. Pour chaque nouvelle société, Stan produit le mémo
   * Proplace puis l'organise selon ce plan et rédige les sections du fonds selon leur consigne ;
   * le texte de ce mémo n'est jamais repris. Le choix se fait dans « Analyser » (cockpit) ; le
   * modèle par défaut (Mon compte) sert aux mémos que Stan lance seul. */
  var TP = en ? {
    title: 'Memo templates', trial: 'Included during your trial · Enterprise plan option',
    preview: 'Included during your preview · Enterprise plan option', saveBtn: '⭐ Save this outline as a template', applyBtn: function (n) { return '🧩 Apply a template (' + n + ')'; },
    locked: 'Turn this outline into your fund’s template, reused for every new memo — an Enterprise plan option.',
    saveTitle: 'Save this outline as a template',
    saveIntro: 'For every new company, Stan writes the Proplace memo, then organises it like this outline and writes your own sections following their brief. The text of this memo is never reused.',
    reading: 'Stan is reading your sections and drafting their brief…',
    name: 'Template name', newOne: 'New template', update: 'Update an existing template',
    outline: 'The outline', outlineHint: 'To change it (order, titles, sections), close this window and use “Memo contents”.',
    proplace: 'Proplace', yours: 'Your section', pdfOn: 'PDF', pdfOff: 'Not in the PDF',
    brief: 'Brief for Stan', briefHint: 'Stan follows it for each new company, using only the memo’s sources. Nothing about this company.',
    briefPh: 'E.g. Assess whether the company could be sold to our key accounts: which products, what extra revenue, which obstacles. Conclude with a clear yes / no.',
    removed: function (n) { return 'Removed from your memos (' + n + ')'; },
    removedHint: 'Stan still computes them behind the scenes (some feed others), they simply won’t appear.',
    others: 'A Proplace section the template doesn’t know (a new one, or one specific to the detailed memo) is kept after the one before it: nothing is lost.',
    tooMany: function (m) { return 'At most ' + m + ' sections of your own per template: remove some from the outline first.'; },
    yoursHead: function (n) { return n + (n > 1 ? ' sections of your own' : ' section of your own') + ', written by Stan for each company'; },
    yoursGo: 'Check the brief ↓',
    noneHead: 'No section of your own yet',
    noneText: 'Your own sections are what makes a template yours: close this window, add them with “＋ Add a section” (title + what you expect), then save the outline. Stan will write them for every company.',
    summary: function (n, c, r) { return n + ' sections · ' + c + ' of your own' + (r ? ' · ' + r + ' removed' : ''); },
    needBrief: 'Each of your sections needs a brief (one or two sentences).',
    needName: 'Give the template a name.',
    def: 'Use it by default for the memos Stan launches on his own',
    defHint: 'In “Analyse”, you can always pick another template or the official Proplace one.',
    saveGo: 'Save the template', saving: 'Saving…',
    saved: function (name) { return 'Template “' + name + '” saved'; },
    savedNext: ['In the cockpit, “Analyse” now offers this template when launching a memo.', 'Stan writes your sections for each new company, from the memo’s sources.', 'Manage, rename or set the default template in My account.'],
    account: 'My account →', done: 'Done',
    applyTitle: 'Apply a template to this memo',
    applyIntro: function (c) { return 'Stan reorganises this memo following the template and writes your sections for ' + (c || 'this company') + '. A new version is created: the current one stays in the history.'; },
    applyGo: 'Apply the template', applyTime: 'About one minute.',
    defaultTag: 'default', line: function (t) { return t.sections + ' sections' + (t.custom ? ' · ' + t.custom + ' of your own: ' + t.custom_titles.join(', ') : ''); },
    steps: { queued: 'Starting…', writing: 'Stan is writing your sections…', applying: 'Applying the outline…' },
    applied: function (name, n) { return 'Template “' + name + '” applied: version ' + n + '.'; },
    background: 'The template keeps being applied: the memo will refresh when it is ready.',
    failed: 'Failed: ', retry: 'Retry'
  } : {
    title: 'Modèles de mémo', trial: 'Inclus pendant votre essai · option de l’offre Entreprise',
    preview: 'Inclus pendant votre aperçu · option de l’offre Entreprise', saveBtn: '⭐ Enregistrer ce plan comme modèle', applyBtn: function (n) { return '🧩 Appliquer un modèle (' + n + ')'; },
    locked: 'Faites de ce plan le modèle de votre fonds, réutilisé pour chaque nouveau mémo — une option de l’offre Entreprise.',
    saveTitle: 'Enregistrer ce plan comme modèle',
    saveIntro: 'Pour chaque nouvelle société, Stan rédige le mémo Proplace, puis l’organise selon ce plan et rédige vos propres sections selon leur consigne. Le texte de ce mémo n’est jamais repris.',
    reading: 'Stan lit vos sections et propose leur consigne…',
    name: 'Nom du modèle', newOne: 'Nouveau modèle', update: 'Mettre à jour un modèle existant',
    outline: 'Le plan', outlineHint: 'Pour le changer (ordre, titres, sections), fermez cette fenêtre et utilisez « Contenu du dossier ».',
    proplace: 'Proplace', yours: 'Votre section', pdfOn: 'PDF', pdfOff: 'Hors PDF',
    brief: 'Consigne pour Stan', briefHint: 'Stan la suit pour chaque nouvelle société, à partir des seules sources du mémo. Rien de propre à cette société.',
    briefPh: 'Ex. : Évalue si la société pourrait être vendue à nos clients grands comptes : quels produits, quel chiffre d’affaires en plus, quels freins. Conclus par oui / non.',
    removed: function (n) { return 'Retirées de vos mémos (' + n + ')'; },
    removedHint: 'Stan les calcule toujours en coulisses (certaines en alimentent d’autres) ; elles n’apparaîtront simplement pas.',
    others: 'Une section Proplace que le modèle ne connaît pas (nouvelle, ou propre au mémo détaillé) reste après celle qui la précède : rien ne se perd.',
    tooMany: function (m) { return m + ' sections à vous au plus par modèle : retirez-en d’abord du plan.'; },
    yoursHead: function (n) { return n + (n > 1 ? ' sections à vous, rédigées' : ' section à vous, rédigée') + ' par Stan pour chaque société'; },
    yoursGo: 'Vérifier la consigne ↓',
    noneHead: 'Aucune section à vous pour l’instant',
    noneText: 'Vos propres sections font de ce modèle le vôtre : fermez cette fenêtre, ajoutez-les avec « ＋ Ajouter une section » (un titre et ce que vous attendez), puis enregistrez le plan. Stan les rédigera pour chaque société.',
    summary: function (n, c, r) { return n + ' sections · ' + c + ' à vous' + (r ? ' · ' + r + ' retirée' + (r > 1 ? 's' : '') : ''); },
    needBrief: 'Chacune de vos sections a besoin d’une consigne (une ou deux phrases).',
    needName: 'Donnez un nom au modèle.',
    def: 'L’utiliser par défaut pour les mémos que Stan lance seul',
    defHint: 'Dans « Analyser », vous pourrez toujours choisir un autre modèle, ou le modèle officiel Proplace.',
    saveGo: 'Enregistrer le modèle', saving: 'Enregistrement…',
    saved: function (name) { return 'Modèle « ' + name + ' » enregistré'; },
    savedNext: ['Dans le cockpit, « Analyser » propose désormais ce modèle au lancement d’un mémo.', 'Stan rédige vos sections pour chaque nouvelle société, à partir des sources du mémo.', 'Renommez vos modèles ou choisissez celui par défaut dans Mon compte.'],
    account: 'Mon compte →', done: 'Terminé',
    applyTitle: 'Appliquer un modèle à ce mémo',
    applyIntro: function (c) { return 'Stan réorganise ce mémo selon le modèle et rédige vos sections pour ' + (c || 'cette société') + '. Une nouvelle version est créée : la version actuelle reste dans l’historique.'; },
    applyGo: 'Appliquer le modèle', applyTime: 'Environ une minute.',
    defaultTag: 'par défaut', line: function (t) { return t.sections + ' sections' + (t.custom ? ' · ' + t.custom + ' à vous : ' + t.custom_titles.join(', ') : ''); },
    steps: { queued: 'Démarrage…', writing: 'Stan rédige vos sections…', applying: 'Le plan s’applique…' },
    applied: function (name, n) { return 'Modèle « ' + name + ' » appliqué : version ' + n + '.'; },
    background: 'Le modèle continue de s’appliquer : le mémo se mettra à jour dès qu’il sera prêt.',
    failed: 'Échec : ', retry: 'Réessayer'
  };
  var tpl = { info: null, loading: null, run: null, timer: 0, dlg: null };
  function loadTemplates(force) {
    if (tpl.loading && !force) return tpl.loading;
    tpl.loading = api('/templates').then(function (j) {
      if (j.ok) { tpl.info = j; renderRailSoon(); }
      return j;
    }).catch(function () { return {}; });
    return tpl.loading;
  }
  function shortFund(name) {
    var w = String(name || '').trim().split(/\s+/);
    if (w.length >= 3 && (/\d/.test(w[0]) || (w[0] === w[0].toUpperCase() && w[0].length <= 6))) return w[0];
    return w.join(' ') || fundLabel(state.fund);
  }
  function templateBlock() {
    var box = el('div', { class: 'ppme-tpl-rail' });
    var info = tpl.info;
    if (!info) { loadTemplates(); return box; }
    box.appendChild(el('b', { class: 'ppme-tpl-h' }, TP.title));
    if (!info.allowed) {
      box.classList.add('locked');
      box.appendChild(el('span', { class: 'ppme-tpl-lock' }, '🔒 ' + TP.locked));
      return box;
    }
    if (info.reason === 'trial' || info.reason === 'preview') box.appendChild(el('span', { class: 'ppme-tpl-trial' }, '✓ ' + TP[info.reason]));
    box.appendChild(el('button', { type: 'button', class: 'ppme-tpl-btn main', 'data-tpl': 'save' }, TP.saveBtn));
    if ((info.templates || []).length) {
      box.appendChild(el('button', { type: 'button', class: 'ppme-tpl-btn', 'data-tpl': 'apply' }, TP.applyBtn(info.templates.length)));
    }
    return box;
  }
  function tplDialog(title, wide) {
    var back = el('div', { class: 'ppme-ui ppme-dlg-back' });
    var box = el('div', { class: 'ppme-dlg ppme-tpl-dlg' + (wide ? ' wide' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ppme-tpl-t' });
    var x = el('button', { type: 'button', class: 'ppme-dlg-x', 'aria-label': K.close }, '×');
    box.appendChild(x);
    box.appendChild(el('h2', { id: 'ppme-tpl-t' }, title));
    var body = el('div', { class: 'ppme-tpl-body' });
    box.appendChild(body);
    var err = el('p', { class: 'ppme-dlg-err', role: 'alert' });
    err.hidden = true;
    box.appendChild(err);
    var act = el('div', { class: 'ppme-dlg-act' });
    var cancel = el('button', { type: 'button', class: 'ppme-dlg-cancel' }, K.cancel);
    var go = el('button', { type: 'button', class: 'ppme-dlg-go' });
    act.appendChild(cancel);
    act.appendChild(go);
    box.appendChild(act);
    back.appendChild(box);
    var d = { back: back, box: box, body: body, err: err, go: go, cancel: cancel, act: act };
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); d.close(); } };
    d.close = function () {
      back.remove();
      document.removeEventListener('keydown', key, true);
      if (tpl.dlg === d) tpl.dlg = null;
      if (tpl.run && d.running) toast(TP.background);
    };
    x.onclick = cancel.onclick = function () { d.close(); };
    back.addEventListener('mousedown', function (e) { if (e.target === back) d.close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(back);
    tpl.dlg = d;
    return d;
  }
  function tplWait(d, text) {
    var w = el('div', { class: 'ppme-dlg-run', role: 'status' });
    w.appendChild(el('span', { class: 'ppme-spin', 'aria-hidden': 'true' }));
    w.appendChild(el('span', { class: 'ppme-dlg-step' }, text));
    d.body.appendChild(w);
    return w;
  }
  function tplError(d, e) {
    d.err.hidden = false;
    d.err.textContent = TP.failed + String((e && e.message) || e);
  }
  function openSaveTemplate() {
    var d = tplDialog('⭐ ' + TP.saveTitle, true);
    d.body.appendChild(el('p', { class: 'ppme-dlg-intro' }, TP.saveIntro));
    var wait = tplWait(d, TP.reading);
    d.go.textContent = TP.saveGo;
    d.go.disabled = true;
    var ready = doc.on && !doc.reading ? save(true) : Promise.resolve(true);
    Promise.resolve(ready).then(function () { return api('/templates/draft', 'POST', {}); }).then(function (j) {
      if (!j.ok) throw new Error(j.detail || j.error || j.status);
      tpl.info = j;
      wait.remove();
      renderSaveForm(d, j);
    }).catch(function (e) { wait.remove(); tplError(d, e); });
  }
  function renderSaveForm(d, j) {
    var draft = j.draft || { sections: [], removed: [] };
    var list = j.templates || [];
    var form = el('div', { class: 'ppme-tpl-form' });
    // le nom, et le modèle à mettre à jour s'il y en a déjà
    var nameRow = el('div', { class: 'ppme-tpl-field' });
    nameRow.appendChild(el('label', { for: 'ppme-tpl-name' }, TP.name));
    var name = el('input', { id: 'ppme-tpl-name', type: 'text', maxlength: '60', class: 'ppme-tpl-input' });
    name.value = (en ? 'Template ' : 'Modèle ') + shortFund(j.fund_name || state.fund);
    nameRow.appendChild(name);
    form.appendChild(nameRow);
    var replace = { id: '' };
    if (list.length) {
      var modes = el('div', { class: 'ppme-tpl-modes', role: 'radiogroup' });
      var pick = el('select', { class: 'ppme-tpl-input', 'aria-label': TP.update });
      list.forEach(function (t) { var o = el('option', { value: t.id }, t.name); pick.appendChild(o); });
      var radio = function (val, label) {
        var lab = el('label', { class: 'ppme-tpl-radio' });
        var r = el('input', { type: 'radio', name: 'ppme-tpl-mode', value: val });
        r.checked = val === 'new';
        r.onchange = function () {
          replace.id = val === 'new' ? '' : pick.value;
          pick.disabled = val === 'new';
          if (val !== 'new') { var t = list.filter(function (x) { return x.id === pick.value; })[0]; if (t) name.value = t.name; }
        };
        lab.appendChild(r);
        lab.appendChild(document.createTextNode(' ' + label));
        return lab;
      };
      modes.appendChild(radio('new', TP.newOne));
      var upd = radio('update', TP.update);
      modes.appendChild(upd);
      pick.disabled = true;
      pick.onchange = function () {
        replace.id = pick.value;
        var t = list.filter(function (x) { return x.id === pick.value; })[0];
        if (t) name.value = t.name;
      };
      modes.appendChild(pick);
      form.appendChild(modes);
    }
    // le plan : chaque section, Proplace ou du fonds ; la consigne des sections du fonds
    var head = el('div', { class: 'ppme-tpl-sub' });
    var mine = draft.sections.filter(function (x) { return x.kind === 'custom'; });
    var ht = el('b', {}, TP.outline);
    ht.appendChild(el('em', {}, TP.summary(draft.sections.length, mine.length, (draft.removed || []).length)));
    head.appendChild(ht);
    head.appendChild(el('span', {}, TP.outlineHint));
    form.appendChild(head);
    var ol = el('ol', { class: 'ppme-tpl-plan' });
    var yours = el('div', { class: 'ppme-tpl-yours' + (mine.length ? '' : ' none') });
    if (mine.length) {
      var yt = el('div', {});
      yt.appendChild(el('b', {}, '✍️ ' + TP.yoursHead(mine.length)));
      yt.appendChild(el('span', {}, mine.map(function (x) { return x.title; }).join(' · ')));
      yours.appendChild(yt);
      var jump = el('button', { type: 'button', class: 'ppme-tpl-jump' }, TP.yoursGo);
      jump.onclick = function () {
        var first = ol.querySelector('.ppme-tpl-sec.custom');
        if (!first) return;
        ol.scrollTop += first.getBoundingClientRect().top - ol.getBoundingClientRect().top - 4;
        var ta = first.querySelector('textarea');
        if (ta) ta.focus({ preventScroll: true });
      };
      yours.appendChild(jump);
    } else {
      var nt = el('div', {});
      nt.appendChild(el('b', {}, '✍️ ' + TP.noneHead));
      nt.appendChild(el('span', {}, TP.noneText));
      yours.appendChild(nt);
    }
    form.appendChild(yours);
    var briefs = {};
    var custom = 0;
    draft.sections.forEach(function (sec, i) {
      var li = el('li', { class: 'ppme-tpl-sec ' + sec.kind });
      var top = el('div', { class: 'ppme-tpl-row' });
      top.appendChild(el('span', { class: 'ppme-tpl-n' }, String(i + 1)));
      top.appendChild(el('span', { class: 'ppme-tpl-name' }, sec.title));
      var chips = el('span', { class: 'ppme-tpl-chips' });
      chips.appendChild(el('span', { class: 'ppme-tpl-chip ' + sec.kind }, sec.kind === 'custom' ? TP.yours : TP.proplace));
      chips.appendChild(el('span', { class: 'ppme-tpl-chip' + (sec.pdf ? ' pdf' : ' off') }, sec.pdf ? TP.pdfOn : TP.pdfOff));
      top.appendChild(chips);
      li.appendChild(top);
      if (sec.kind === 'custom') {
        custom += 1;
        var lab = el('label', { class: 'ppme-tpl-brief' });
        lab.appendChild(el('span', {}, TP.brief));
        var ta = el('textarea', { rows: '3', maxlength: '1200', placeholder: TP.briefPh });
        ta.value = sec.brief || '';
        ta.oninput = function () { ta.classList.remove('bad'); };
        briefs[sec.id] = ta;
        lab.appendChild(ta);
        lab.appendChild(el('small', {}, TP.briefHint));
        li.appendChild(lab);
      }
      ol.appendChild(li);
    });
    form.appendChild(ol);
    if ((draft.removed || []).length) {
      var det = el('details', { class: 'ppme-tpl-removed' });
      det.appendChild(el('summary', { style: 'font:700 13px system-ui,-apple-system,sans-serif!important;color:#0B3B2C!important;cursor:pointer;padding:0!important;margin:0!important' }, TP.removed(draft.removed.length)));
      var ul = el('ul');
      draft.removed.forEach(function (sid) { ul.appendChild(el('li', {}, (draft.removed_titles || {})[sid] || sid)); });
      det.appendChild(ul);
      det.appendChild(el('small', {}, TP.removedHint));
      form.appendChild(det);
    }
    form.appendChild(el('p', { class: 'ppme-tpl-note' }, TP.others));
    var defLab = el('label', { class: 'ppme-tpl-def' });
    var defBox = el('input', { type: 'checkbox' });
    defLab.appendChild(defBox);
    var defTxt = el('span', {});
    defTxt.appendChild(el('b', {}, TP.def));
    defTxt.appendChild(el('small', {}, TP.defHint));
    defLab.appendChild(defTxt);
    form.appendChild(defLab);
    d.body.appendChild(form);
    var max = j.max_custom || 5;
    d.go.disabled = false;
    if (custom > max) { tplError(d, TP.tooMany(max)); d.go.disabled = true; }
    setTimeout(function () { name.focus(); name.select(); }, 0);
    d.go.onclick = function () {
      d.err.hidden = true;
      if (!name.value.trim()) { tplError(d, TP.needName); name.focus(); return; }
      var missing = Object.keys(briefs).filter(function (k) { return briefs[k].value.trim().length < 15; });
      if (missing.length) {
        missing.forEach(function (k) { briefs[k].classList.add('bad'); });
        briefs[missing[0]].focus();
        tplError(d, TP.needBrief);
        return;
      }
      var body = {
        name: name.value.trim(), replace: replace.id, default: defBox.checked,
        removed: draft.removed || [], contact_pdf: draft.contact_pdf !== false,
        sections: draft.sections.map(function (sec) {
          var out = { kind: sec.kind, id: sec.id, title: sec.title, pdf: sec.pdf };
          if (sec.kind === 'custom') out.brief = briefs[sec.id].value.trim();
          return out;
        })
      };
      d.go.disabled = true;
      d.go.textContent = TP.saving;
      api('/templates', 'POST', body).then(function (r) {
        if (!r.ok) throw new Error(r.detail || r.error || r.status);
        tpl.info = r;
        renderRail();
        savedView(d, r.template || { name: body.name });
      }).catch(function (e) { d.go.disabled = false; d.go.textContent = TP.saveGo; tplError(d, e); });
    };
  }
  function savedView(d, t) {
    d.body.innerHTML = '';
    d.err.hidden = true;
    var ok = el('div', { class: 'ppme-tpl-ok' });
    ok.appendChild(el('span', { class: 'ppme-tpl-check', 'aria-hidden': 'true' }, '✓'));
    ok.appendChild(el('b', {}, TP.saved(t.name)));
    var ul = el('ul');
    TP.savedNext.forEach(function (x) { ul.appendChild(el('li', {}, x)); });
    ok.appendChild(ul);
    d.body.appendChild(ok);
    d.cancel.remove();
    var acc = el('a', { class: 'ppme-tpl-account', href: 'https://proplace.co/' + (en ? 'en' : 'fr') + '/compte' + (state.fund ? '?fund=' + encodeURIComponent(state.fund) : ''), target: '_blank', rel: 'noopener' }, TP.account);
    d.act.insertBefore(acc, d.go);
    d.go.disabled = false;
    d.go.textContent = TP.done;
    d.go.onclick = function () { d.close(); };
  }
  function openApplyTemplate() {
    var info = tpl.info || {};
    var list = info.templates || [];
    if (!list.length) return;
    var d = tplDialog('🧩 ' + TP.applyTitle);
    d.body.appendChild(el('p', { class: 'ppme-dlg-intro' }, TP.applyIntro(memoName())));
    var pick = info.default && list.some(function (t) { return t.id === info.default; }) ? info.default : list[0].id;
    var group = el('div', { class: 'ppme-dlg-modes', role: 'radiogroup', 'aria-label': TP.applyTitle });
    var draw = function () {
      group.innerHTML = '';
      list.forEach(function (t) {
        var on = t.id === pick;
        var lab = el('label', { class: 'ppme-dlg-mode' + (on ? ' is-on' : '') });
        var r = el('input', { type: 'radio', name: 'ppme-tpl-pick', value: t.id });
        r.checked = on;
        r.onchange = function () { pick = t.id; draw(); };
        lab.appendChild(r);
        var txt = el('span', { class: 'ppme-dlg-mtxt' });
        var h = el('span', { class: 'ppme-dlg-mhead' });
        h.appendChild(el('b', {}, t.name));
        if (t.id === info.default) h.appendChild(el('span', { class: 'ppme-dlg-tag ok' }, TP.defaultTag));
        txt.appendChild(h);
        txt.appendChild(el('small', {}, TP.line(t)));
        lab.appendChild(txt);
        group.appendChild(lab);
      });
    };
    draw();
    d.body.appendChild(group);
    var cost = el('p', { class: 'ppme-dlg-cost' }, TP.applyTime);
    d.body.appendChild(cost);
    d.go.textContent = TP.applyGo;
    d.go.onclick = function () {
      d.err.hidden = true;
      d.go.disabled = true;
      var ready = doc.on && !doc.reading ? save(true) : Promise.resolve(true);
      Promise.resolve(ready).then(function () { return api('/templates/apply', 'POST', { template_id: pick }); }).then(function (r) {
        if (!r.ok) throw new Error(r.detail || r.error || r.status);
        tpl.run = { rid: r.run_id, name: r.name, t0: Date.now(), step: 'queued' };
        group.hidden = true;
        cost.hidden = true;
        d.running = true;
        showTplRun();
        pollTpl();
      }).catch(function (e) { d.go.disabled = false; d.go.textContent = TP.retry; tplError(d, e); });
    };
  }
  function showTplRun() {
    var d = tpl.dlg, run = tpl.run;
    if (!d || !run) return;
    if (!d.prog) { d.prog = el('div', { class: 'ppme-dlg-run', role: 'status' }); d.body.appendChild(d.prog); }
    d.prog.innerHTML = '';
    d.prog.appendChild(el('span', { class: 'ppme-spin', 'aria-hidden': 'true' }));
    d.prog.appendChild(el('span', { class: 'ppme-dlg-step' }, run.name + ' — ' + (TP.steps[run.step] || TP.steps.queued)));
    d.prog.appendChild(el('span', { class: 'ppme-dlg-time' }, Math.round((Date.now() - run.t0) / 1000) + ' s'));
    d.go.disabled = true;
    d.go.textContent = TP.steps[run.step] || TP.steps.queued;
  }
  function pollTpl() {
    clearTimeout(tpl.timer);
    var run = tpl.run;
    if (!run) return;
    tpl.timer = setTimeout(function () {
      api('/templates/runs/' + run.rid).then(function (s) {
        if (tpl.run !== run) return;
        if (!s.ok) throw new Error(s.detail || s.error || s.status);
        if (s.state === 'error') { tpl.run = null; throw new Error(s.error || 'erreur'); }
        if (s.state === 'done') {
          tpl.run = null;
          if (tpl.dlg) { tpl.dlg.running = false; tpl.dlg.close(); }
          (state.role ? startEditor() : loadVersion(s.n, true)).then(function () { toast(TP.applied(run.name, s.n)); renderRail(); });
          return;
        }
        run.step = s.step || run.step;
        showTplRun();
        pollTpl();
      }).catch(function (e) {
        var msg = String((e && e.message) || '');
        if (tpl.run === run && (e instanceof TypeError || /^(5\d\d|0|429)$/.test(msg))) { pollTpl(); return; }
        tpl.run = null;
        if (tpl.dlg) { tpl.dlg.running = false; tpl.dlg.go.disabled = false; tpl.dlg.go.textContent = TP.retry; tplError(tpl.dlg, e); }
        else toast(TP.failed + msg);
      });
    }, 2500);
  }
  function pdfName() {
    var named = document.querySelector('.sidebar-company-name');
    var name = String(state.company || ctx.name || ctx.company_name || (named && named.textContent) || '').trim();
    var head = state.head || {};
    return P.file(name, state.preview || head.n).replace(/[\\/:*?"<>|]+/g, ' ');
  }
  // le menu de gauche de la page suit le dossier (ordre, titres, sections ajoutées ou supprimées)
  function replaceNav(html) {
    var sb = document.querySelector('.sidebar');
    if (!sb || !html) return;
    var items = Array.prototype.filter.call(sb.children, function (n) { return n.matches('a.nav-item[href^="#"], .sb-nav-heading'); });
    if (!items.length) return;
    var stop = items[items.length - 1].nextSibling;
    var n = items[0];
    while (n && n !== stop) { var next = n.nextSibling; if (n !== doc.rail) sb.removeChild(n); n = next; }
    var tpl = document.createElement('template');
    tpl.innerHTML = html;
    sb.insertBefore(tpl.content, stop);
    var spy = document.getElementById('memo-scrollspy');
    if (spy) { var s = document.createElement('script'); s.text = spy.text; document.body.appendChild(s); s.remove(); }
  }

  /* la barre d'édition, en tête du mémo */
  function buildBar() {
    if (!doc.bar) {
      var b = el('div', { class: 'ppme-ui ppme-dbar', role: 'toolbar', 'aria-label': READER ? D.reading : D.bar });
      var tools = el('div', { class: 'ppme-dbar-tools' }), side = el('div', { class: 'ppme-dbar-side' });
      b.appendChild(tools);
      b.appendChild(side);
      var into = tools;
      var add = function (cmd, label, title, cls) {
        var x = el('button', { type: 'button', 'data-cmd': cmd, title: title || label, class: cls || '' });
        x.setAttribute('data-l0', label);
        (SHORT[cmd] || []).forEach(function (l, i) { if (l) x.setAttribute('data-l' + (i + 1), l); });
        x.innerHTML = label;
        into.appendChild(x);
        return x;
      };
      var sep = function (cls) { into.appendChild(el('span', { class: 'ppme-sep ' + (cls || '') })); };
      // 15/10 — « Avis humain » à gauche d'Aperçu : visible dès que l'avis se lit ou se valide ici
      var humanButton = function () {
        var h = add('human', (humanReview && humanReview.note ? '✓ ' : '') + (en ? 'Human opinion' : 'Avis humain'),
          en ? 'Read or validate your Corporate Developer’s opinion' : 'Lire ou valider l’avis de votre Corporate Developer', 'ppme-human');
        h.hidden = !humanReviewShown();
        h.classList.toggle('ppme-human-done', !!(humanReview && humanReview.note));
      };
      if (EMBED || GUEST) { add('plan', '☰ ' + D.outline, D.rail, 'ppme-planbtn'); sep(); }
      if (editorial && area.querySelector('.split-container > .img-col img')) {
        var size = el('select', { class: 'ppme-image-width', 'aria-label': en ? 'Image width' : 'Taille des images' });
        [25, 33, 40, 50].forEach(function (width) {
          var option = el('option', { value: String(width) }, (en ? 'Images ' : 'Images ') + width + ' %');
          option.selected = width === ([25, 33, 40, 50].indexOf(editorial.imageWidth) >= 0 ? editorial.imageWidth : 25); size.appendChild(option);
        });
        size.onchange = function () {
          Array.prototype.forEach.call(area.querySelectorAll('.split-container'), function (split) {
            if (split.querySelector('.img-col img')) setSplit({ split: split }, Number(size.value));
          });
        };
        tools.appendChild(size); sep();
      }
      if (!READER) {
        add('bold', '<b>G</b>', D.bold, 'ppme-edonly');
        add('italic', '<i>I</i>', D.italic, 'ppme-edonly');
        add('list', '• ' + D.listLbl, D.list, 'ppme-edonly');
        add('heading', D.headingLbl, D.heading, 'ppme-edonly');
        add('link', '🔗', D.link, 'ppme-edonly');
        add('image', '🖼 ' + D.image, D.imageHint, 'ppme-edonly');
        add('video', '▶ ' + D.video, D.videoHint, 'ppme-edonly');
        sep('ppme-edonly');
        add('note', '＋ ' + D.note, D.noteHint, 'ppme-edonly');
        add('section', '＋ ' + D.section, D.sectionHint, 'ppme-edonly');
        add('offsec', '✕ ' + D.removeSec, D.removeSecHint, 'ppme-edonly');
      }
      tools.appendChild(el('span', { class: 'ppme-readnote' }, D.reading));
      tools.appendChild(el('span', { class: 'ppme-hintx', role: 'status' }));
      into = side;
      if (!READER) {
        add('undo', '↶', D.undo, 'ppme-edonly');
        add('redo', '↷', D.redo, 'ppme-edonly');
        sep('ppme-edonly');
        add('status', D.auto, D.versionsHint, 'ppme-st');
        add('save', D.save, D.saveHint, 'ppme-savebtn ppme-edonly');
        humanButton();
        add('preview', D.preview, D.previewHint, 'ppme-prev');
      } else {
        side.appendChild(el('span', { class: 'ppme-st', role: 'status' }));
        if (!editorial) humanButton();
      }
      if (GUEST) add('login', D.login, D.loginHint, 'ppme-login').hidden = !!(session() || state.role);
      // 13/11 (Antoine) — le 2-pager en tête des trois exports, le plus mis en avant ; pas pour un édito (aucune API)
      if (!editorial) add('pager', PG.btn, PG.hint, 'ppme-pager');
      add('pdf', D.pdf, D.pdfHint, 'ppme-pdf');
      if (!editorial || (editorial.decks || []).some(function (item) { return /^https:\/\//.test(String(item.url || '')); })) {
        add('deck', editorial ? (en ? '🎞 Market carousels' : '🎞 Carrousels du marché') : K.btn, editorial ? (en ? 'Download the prepared market carousels (PDF)' : 'Télécharger les carrousels du marché préparés (PDF)') : K.hint, 'ppme-deck');
      }
      b.addEventListener('mousedown', function (e) {
        var x = e.target.closest('button[data-cmd]');
        if (x && x.getAttribute('data-cmd') !== 'status') e.preventDefault();      // le curseur reste dans le texte
      });
      b.addEventListener('click', barClick);
      doc.bar = b;
      // la barre suit SA largeur (page du mémo, onglet du cockpit) : étroite, deux lignes nettes
      if (window.ResizeObserver) new ResizeObserver(fitBar).observe(b);
      mountLangSwitch();                 // 03/11 — FR / EN (dans la barre quand la page n'a pas de barre latérale)
    }
    var first = doc.bar;
    if (editorial && READER) {
      if (!doc.barShell) {
        doc.barShell = el('div', { class: 'ppme-ui ppme-editorial-tools', role: 'toolbar', 'aria-label': en ? 'Reading tools' : 'Outils de lecture' });
        doc.bar.id = 'ppme-editorial-toolbar';
        doc.bar.setAttribute('role', 'group');
        var note = doc.bar.querySelector('.ppme-readnote');
        if (note) note.title = D.reading;
        var toggle = el('button', { type: 'button', class: 'ppme-editorial-toggle', 'aria-controls': doc.bar.id });
        var expanded = typeof editorial.toolbarExpanded === 'boolean' ? editorial.toolbarExpanded
          : !(typeof editorial.compactToolbar === 'boolean' ? editorial.compactToolbar
            : window.matchMedia && window.matchMedia('(max-width:700px)').matches);
        var reveal = function () {
          doc.bar.hidden = !expanded;
          doc.barShell.classList.toggle('ppme-tools-closed', !expanded);
          toggle.setAttribute('aria-expanded', String(expanded));
          toggle.textContent = expanded ? (en ? 'Hide tools' : 'Masquer les outils') : (en ? 'Show tools' : 'Afficher les outils');
          toggle.title = toggle.textContent;
          if (!expanded) { closeMenu(); doc.railOpen = false; renderRail(); }
          else fitBar();
        };
        toggle.addEventListener('click', function () { expanded = !expanded; reveal(); });
        doc.barShell.appendChild(toggle); doc.barShell.appendChild(doc.bar);
        reveal();
      }
      first = doc.barShell;
    }
    if (first.parentNode !== area || area.firstChild !== first) area.insertBefore(first, area.firstChild);
    updateBar();
  }
  // 11/10 — « ça doit tenir sur une ligne, sinon raccourcis le texte des boutons » (Antoine) : la
  // barre essaie les libellés entiers ; puis les longs raccourcis (📄 Exporter en PDF, 🎞 Deck, ✕ Section,
  // ✓ v3 · 14:04) ; puis la mise en forme en icônes (•, T, 🖼, ▶ — 📄 PDF, ✓ v3) ; puis tout en icônes.
  // L'infobulle garde l'intitulé complet. Deux lignes seulement si même les icônes ne tiennent pas.
  var SHORT = {
    pager: ['📑 2-pager'], pdf: [en ? '📄 Export PDF' : '📄 Exporter en PDF', '📄 PDF'], deck: editorial ? [en ? '🎞 Market carousels' : '🎞 Carrousels du marché', en ? '🎞 Carousels' : '🎞 Carrousels'] : ['🎞 Deck'], offsec: ['✕ Section'],
    list: [null, '•'], heading: [null, en ? 'H' : 'T'], image: [null, '🖼'], video: [null, '▶'],
    preview: [null, null, '👁'], save: [null, null, '💾'], login: [null, null, '🔑'], plan: [null, null, '☰'],
    human: [null, en ? 'Opinion' : 'Avis', '🟡']
  };
  function applyLabel(x) {
    if (!x || !x.hasAttribute('data-l0') || x.getAttribute('aria-busy') === 'true') return;
    var lvl = doc.barLevel || 0, label = x.getAttribute('data-l0');
    for (var i = lvl; i > 0; i--) { if (x.hasAttribute('data-l' + i)) { label = x.getAttribute('data-l' + i); break; } }
    if (x.innerHTML !== label) x.innerHTML = label;
  }
  function setBarLevel(level) {
    doc.barLevel = level;
    Array.prototype.forEach.call(doc.bar.querySelectorAll('button[data-l0]'), applyLabel);
    var note = doc.bar.querySelector('.ppme-readnote');
    if (note) note.textContent = level ? (en ? 'Preview' : 'Aperçu') : D.reading;
    status(doc.state || 'idle');
  }
  function barOverflows() {
    var b = doc.bar, tools = b.querySelector('.ppme-dbar-tools');
    var kids = Array.prototype.filter.call(tools ? tools.children : [], function (k) { return k.offsetWidth > 0; });
    // une deuxième rangée commence sous la première (une mention plus petite, centrée, n'en est pas une)
    var row = kids.length ? kids[0].offsetTop + kids[0].offsetHeight - 2 : 0;
    var wrapped = kids.some(function (k) { return k.offsetTop >= row; });
    return wrapped || b.scrollWidth > b.clientWidth + 2;
  }
  function fitBar() {
    var b = doc.bar;
    if (!b || b.hidden) return;
    b.classList.remove('ppme-narrow');
    if (editorial && READER) {
      // Editorial tools stay on one line; the control group scrolls without
      // moving its show/hide button or clipping the outline popover.
      setBarLevel(2);
      document.documentElement.style.setProperty('--ppme-reader-bar-h', ((doc.barShell || b).offsetHeight + 12) + 'px');
      return;
    }
    var level = 0;
    while (true) {
      setBarLevel(level);
      if (!barOverflows() || level === 3) break;
      level++;
    }
    if (barOverflows() && window.innerWidth > 640) b.classList.add('ppme-narrow');
    if (READER) document.documentElement.style.setProperty('--ppme-reader-bar-h', (b.offsetHeight + 12) + 'px');
  }
  function barHint(text) {
    var h = doc.bar && doc.bar.querySelector('.ppme-hintx');
    if (!h) return;
    h.textContent = text;
    clearTimeout(doc.hintT);
    doc.hintT = setTimeout(function () { h.textContent = ''; }, 2800);
  }
  function updateBar() {
    var b = doc.bar;
    if (!b || READER) return;
    b.querySelector('[data-cmd="undo"]').disabled = !doc.history.length && !doc.typing;
    b.querySelector('[data-cmd="redo"]').disabled = !doc.future.length;
    var prev = b.querySelector('[data-cmd="preview"]');
    prev.setAttribute('data-l0', doc.reading ? D.backToEdit : D.preview);
    prev.setAttribute('data-l3', doc.reading ? '✏️' : '👁');
    applyLabel(prev);
  }
  function status(kind, detail) {
    doc.state = kind;
    var s = doc.bar && doc.bar.querySelector('.ppme-st');
    if (!s) return;
    if (editorial) {
      s.className = 'ppme-st';
      s.textContent = (en ? 'Read only' : 'Lecture seule') + (/^\d{4}-\d{2}-\d{2}$/.test(editorial.day || '') ? ' · ' + editorial.day : '');
      s.title = s.textContent;
      return;
    }
    var h = state.head || {};
    if (READER && !h.n && pageVersion()) {
      var latest = '';
      sections().forEach(function (sec) {
        var at = sec.getAttribute('data-pp-edited-at') || '';
        if (Date.parse(at) > (Date.parse(latest) || 0)) latest = at;
      });
      h = { n: pageVersion(), at: latest, kind: latest ? 'edit' : 'generated' };
    }
    var text = kind === 'saving' ? D.saving : kind === 'dirty' ? D.dirty : kind === 'error' ? D.err
      : kind === 'conflict' ? D.conflictSt
      : READER && h.n ? (h.at ? D.savedAt(h.n, hour(h.at)) : (en ? 'Saved · v' : 'Enregistré · v') + h.n)
      : (kind === 'saved' || (h.n && h.kind && h.kind !== 'generated')) ? D.savedAt(h.n, hour(h.at)) : D.auto;
    s.className = 'ppme-st ' + kind + (text === D.auto ? ' generic' : '');
    // une barre serrée : « ✓ v3 · 14:04 », puis « ✓ v3 »
    if (doc.barLevel) text = text.replace(/^✓\s*(Enregistré|Saved)\s*·\s*/, '✓ ');
    if (doc.barLevel > 1) text = text.replace(/^(✓ v\d+)\s*·.*$/, '$1');
    s.textContent = text;
    s.title = detail ? T.error + detail : D.versionsHint;
  }
  function barClick(e) {
    var b = e.target.closest('button[data-cmd]');
    if (!b) return;
    var cmd = b.getAttribute('data-cmd');
    if (READER && ['plan', 'pager', 'pdf', 'deck', 'login', 'human'].indexOf(cmd) < 0) return;
    if (cmd === 'human') { openHumanDialog(); return; }
    if (cmd === 'login') { login(); return; }
    if (cmd === 'save') { save(); return; }
    if (cmd === 'pager') { openPager(); return; }
    if (cmd === 'pdf') { exportPdf(); return; }
    if (cmd === 'deck') { openDeck(); return; }
    if (cmd === 'preview') { setReading(!doc.reading); return; }
    if (cmd === 'undo') { undo(); return; }
    if (cmd === 'redo') { redo(); return; }
    if (cmd === 'status') { if (doc.state === 'error') save(); else openVersions(); return; }
    if (cmd === 'plan') { doc.railOpen = !doc.railOpen; renderRail(); return; }
    var sec = secOf(caretEl());
    if (cmd === 'section') { addSection(sec ? sec.id : null); return; }
    if (!sec) { barHint(D.where); return; }
    if (cmd === 'offsec') { toggleSectionPdf(sec.id === CONTACT ? 'fiche-contact' : sec.id); return; }
    if (cmd === 'note') { insertNote(sec); return; }
    if (cmd === 'image') { imageMenu(b, sec); return; }
    if (cmd === 'video') { askVideo(sec, { after: anchorBlock(sec) }); return; }
    if (cmd === 'link') {
      var url = window.prompt(D.linkAsk, 'https://');
      if (!url || !/^https?:\/\//i.test(url)) return;
      change([sec.id], function () { document.execCommand('createLink', false, url); });
      return;
    }
    change([sec.id], function () {
      if (cmd === 'bold' || cmd === 'italic') document.execCommand(cmd, false, null);
      else if (cmd === 'list') document.execCommand('insertUnorderedList', false, null);
      else if (cmd === 'heading') {
        var cur = caretEl();
        var blk = cur && cur.closest('h3, h4, p, li, div');
        document.execCommand('formatBlock', false, blk && /^H[34]$/.test(blk.tagName) ? 'p' : 'h3');
      }
    });
  }
  function openVersions() {
    var SJ = stan();
    if (!SJ) return;
    mountStan();
    ver.open = true;
    SJ.open('history');
    loadVersions();
  }
  function setReading(on, silent) {
    if (READER) { on = true; silent = true; }
    unselectMedia();
    if (on && !silent) save(true);
    doc.reading = !!on;
    document.body.classList.toggle('ppme-reading', doc.reading);
    composeReading();                      // la même mise en page à l'édition qu'à la lecture
    sections().forEach(function (sec) { sec.setAttribute('contenteditable', doc.reading ? 'false' : 'true'); });
    if (byId(CONTACT)) byId(CONTACT).setAttribute('contenteditable', doc.reading ? 'false' : 'true');
    hideTools();
    closeMenu();
    updateBar();
  }
  function insertNote(sec, after) {
    var cur = caretEl();
    var anchor = after || (cur && sec.contains(cur) ? (cur.closest('table, ul, ol') || cur.closest(BLOC)) : null);
    if (anchor && (!sec.contains(anchor) || anchor === sec)) anchor = null;
    if (anchor && !after) anchor = blockOf(anchor, sec) || anchor;
    var note = el('div', { class: 'pp-team-note', style: NOTE_STYLE });
    var head = el('p');
    head.appendChild(el('strong', {}, D.noteTitle));
    var body = el('p', {}, D.notePh);
    note.appendChild(head);
    note.appendChild(body);
    change([sec.id], function () {
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(note, anchor.nextSibling);
      else sec.appendChild(note);
    });
    selectText(body);
  }
  function toggleSectionPdf(id) {
    var wasIn = inPdf(id);
    change([], function () { doc.print[id] = !wasIn; });
    if (wasIn) toast(D.secOff(byId(id) ? titleOf(byId(id)) : id), [{ label: D.undoBtn, run: undo }]);
  }
  function applyPrintMarks() {
    sections().forEach(function (sec) { sec.classList.toggle('ppme-off', !inPdf(sec.id)); });
    var card = contactCard();
    if (card) card.classList.toggle('ppme-off', doc.print['fiche-contact'] === false);
  }

  /* les sections : déplacer, ajouter, renommer, supprimer */
  function moveSection(sid, to) {
    var ids = order().filter(function (x) { return x !== sid; });
    if (!byId(sid)) return;
    ids.splice(Math.max(0, Math.min(to, ids.length)), 0, sid);
    change([], function () { arrange(ids.map(byId).filter(Boolean)); });
    flash(byId(sid));
  }
  function addSection(afterSid) {
    var sid = 'pp-' + rid();
    var sec = el('div', { class: 'section-container', id: sid });
    var h = el('h2', { class: 'section-title' }, D.newTitle);
    var block = el('div', { class: 'text-block' });
    block.appendChild(el('p', {}, D.newText));
    sec.appendChild(h);
    sec.appendChild(block);
    var list = sections(), ref = afterSid ? byId(afterSid) : null;
    list.splice(ref ? list.indexOf(ref) + 1 : list.length, 0, sec);
    change([], function () { arrange(list); prepareSection(sec); });
    doc.touched[sid] = true;
    sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
    selectText(h);
  }
  function renameSection(sid) {
    var sec = byId(sid), t = sec && sec.querySelector('.section-title, h2');
    if (!t) return;
    sec.scrollIntoView({ block: 'start', behavior: 'smooth' });
    selectText(t);
  }
  function deleteSection(sid) {
    var sec = byId(sid);
    if (!sec) return;
    var t = titleOf(sec);
    if (!window.confirm(D.deleteAsk(t))) return;
    change([], function () { sec.parentNode.removeChild(sec); });
    toast(D.deleted(t), [{ label: D.undoBtn, run: undo }]);
  }

  /* les blocs : une poignée ⋮⋮ dans la marge, comme dans Notion — un clic ouvre les actions
   * (monter, descendre, dupliquer, note après, retirer), on la fait glisser pour déplacer le
   * bloc. Rien ne recouvre le texte : le bloc visé ne s'entoure qu'au survol de sa poignée. */
  function makeHandle(fine) {
    var h = el('button', { type: 'button', class: 'ppme-ui ppme-handle' + (fine ? ' fin' : ''), draggable: 'true', hidden: '',
      title: fine ? D.handleFin : D.handle, 'aria-label': fine ? D.handleFin : D.handle }, '⋮⋮');
    var box = function () { return fine ? doc.finBox : doc.box; };
    h.addEventListener('mouseenter', function () {
      clearTimeout(doc.hideT);
      var n = nodeOf(fine);
      if (n) boxAt(box(), n.getBoundingClientRect());
    });
    h.addEventListener('mouseleave', function () { if (!doc.menu) box().hidden = true; scheduleHide(); });
    h.addEventListener('mousedown', function () { doc.pressed = nodeOf(fine); });
    h.addEventListener('click', function () {
      var n = nodeOf(fine);
      if (!n) return;
      boxAt(box(), n.getBoundingClientRect());
      blockMenu(n, h, fine);
    });
    h.addEventListener('dragstart', function (e) {
      var node = doc.pressed || nodeOf(fine);
      if (!node) { e.preventDefault(); return; }
      closeMenu();
      doc.drag = { node: node };
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'ppme-block');
      node.classList.add('ppme-dragging');
    });
    h.addEventListener('dragend', endDrag);
    document.body.appendChild(h);
    return h;
  }
  function nodeOf(fine) { return doc.hover && (fine ? doc.hover.fin : doc.hover.block); }
  function buildTools() {
    if (doc.tools) return;
    doc.box = el('div', { class: 'ppme-ui ppme-hl-box', hidden: '' });
    doc.finBox = el('div', { class: 'ppme-ui ppme-hl-box fin', hidden: '' });
    doc.dropLine = el('div', { class: 'ppme-ui ppme-drop', hidden: '' });
    document.body.appendChild(doc.box);
    document.body.appendChild(doc.finBox);
    document.body.appendChild(doc.dropLine);
    doc.tools = makeHandle(false);
    doc.finTools = makeHandle(true);
  }
  function boxAt(box, r) {
    box.style.top = (r.top + window.scrollY) + 'px';
    box.style.left = (r.left + window.scrollX) + 'px';
    box.style.width = r.width + 'px';
    box.style.height = r.height + 'px';
    box.hidden = false;
  }
  function showTools(block, fin) {
    buildTools();
    clearTimeout(doc.hideT);
    doc.hover = { block: block, fin: fin };
    if (!doc.menu) {
      doc.box.hidden = true;
      doc.finBox.hidden = true;
    }
    var sx = window.scrollX, sy = window.scrollY;
    if (block) {
      var r = block.getBoundingClientRect();
      doc.tools.hidden = false;
      // une liste ou un tableau survolé ligne par ligne : la poignée du bloc passe au-dessus
      doc.tools.style.left = Math.max(2, fin ? r.left + sx : r.left + sx - 28) + 'px';
      doc.tools.style.top = (fin ? r.top + sy - 24 : r.top + sy + 2) + 'px';
    } else doc.tools.hidden = true;
    if (fin) {
      var f = fin.getBoundingClientRect();
      var x = fin.matches('tr') ? fin.closest('table').getBoundingClientRect().left : f.left;
      doc.finTools.hidden = false;
      doc.finTools.style.left = Math.max(2, x + sx - 21) + 'px';
      doc.finTools.style.top = (f.top + sy + Math.max(0, (Math.min(f.height, 26) - 18) / 2)) + 'px';
    } else doc.finTools.hidden = true;
  }
  function blockMenu(node, anchor, fine) {
    if (!secOf(node)) return;
    var island = node.matches('[data-pp-island]');
    openMenu([
      ['↑ ' + D.moveUp, function () { moveBlock(node, -1); }, !siblingBlock(node, -1)],
      ['↓ ' + D.moveDown, function () { moveBlock(node, 1); }, !siblingBlock(node, 1)],
      island ? null : ['⧉ ' + D.dup, function () { duplicateBlock(node); }],
      fine ? null : ['＋ ' + D.noteAfter, function () { insertNote(secOf(node), node); }],
      ['✕ ' + D.remove, function () { removeBlock(node); }, false, 'danger']
    ], anchor, function () { if (doc.box) doc.box.hidden = true; if (doc.finBox) doc.finBox.hidden = true; });
  }
  function hideTools() {
    clearTimeout(doc.hideT);
    if (doc.menu && doc.menu.dataset.kind === 'block') closeMenu();
    doc.hover = null;
    [doc.tools, doc.finTools, doc.box, doc.finBox].forEach(function (n) { if (n) n.hidden = true; });
  }
  function scheduleHide() {
    clearTimeout(doc.hideT);
    doc.hideT = setTimeout(hideTools, 450);
  }
  function hoverAt(target) {
    var sec = secOf(target);
    if (!sec) { scheduleHide(); return; }
    var fin = finOf(target, sec);
    var block = blockOf(fin ? fin.parentElement : target, sec);
    if (!block && !fin) { scheduleHide(); return; }
    if (doc.hover && doc.hover.block === block && doc.hover.fin === fin) { clearTimeout(doc.hideT); return; }
    showTools(block, fin);
  }
  function siblingBlock(node, dir) {
    var s = dir < 0 ? node.previousElementSibling : node.nextElementSibling;
    while (s && s.matches(QUIET)) s = dir < 0 ? s.previousElementSibling : s.nextElementSibling;
    return s && !s.matches('.section-title') ? s : null;
  }
  function moveBlock(node, dir) {
    var sec = secOf(node), s = siblingBlock(node, dir);
    if (!sec || !s) return;
    change([sec.id], function () { s.parentNode.insertBefore(node, dir < 0 ? s : s.nextSibling); });
    flash(node);
    if (doc.hover) showTools(doc.hover.block && doc.hover.block.isConnected ? doc.hover.block : null,
      doc.hover.fin && doc.hover.fin.isConnected ? doc.hover.fin : null);
  }
  function duplicateBlock(node) {
    var sec = secOf(node);
    if (!sec || node.matches('[data-pp-island]')) return;
    var c = node.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('[data-pp-island]'), function (n) { n.parentNode.removeChild(n); });
    c.removeAttribute('id');
    Array.prototype.forEach.call(c.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
    change([sec.id], function () { node.parentNode.insertBefore(c, node.nextSibling); });
    flash(c);
  }
  function removeBlock(node) {
    var sec = secOf(node);
    if (!sec) return;
    change([sec.id], function () { node.parentNode.removeChild(node); });
    hideTools();
    toast(D.removed, [{ label: D.undoBtn, run: undo }]);
  }
  // glisser un bloc : une ligne avec une ligne, un élément de liste dans une liste, un bloc entre deux blocs
  function dropTarget(e) {
    var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
    var sec = secOf(t), node = doc.drag && doc.drag.node;
    if (!sec || !node || !t) return null;
    var cand;
    if (node.matches('tr')) {
      cand = t.closest('tr');
      if (!cand || cand.closest('table') !== node.closest('table')) return null;
    } else if (node.matches('li')) {
      cand = t.closest('li');
      if (!cand) {
        var list = t.closest('ul, ol');
        return list && sec.contains(list) && !list.contains(node) ? { ref: list, inside: true } : null;
      }
    } else {
      cand = t.closest(BLOC);
      var outer = cand && cand.closest('table, ul, ol');
      if (outer && sec.contains(outer)) cand = outer;
      var island = cand && cand.closest('[data-pp-island]');
      if (island && sec.contains(island)) cand = islandBlock(island, sec);
      if (!cand || cand === sec || !sec.contains(cand)) {
        var title = t.closest('.section-title');
        return title && sec.contains(title) ? { ref: title, after: true } : null;
      }
      cand = englobant(cand, sec);
    }
    if (!cand || cand === node || node.contains(cand) || cand.contains(node) || !secOf(cand)) return null;
    var r = cand.getBoundingClientRect();
    return { ref: cand, after: e.clientY > r.top + r.height / 2 };
  }
  function showDrop(target) {
    var r = target.ref.getBoundingClientRect();
    var line = doc.dropLine;
    line.style.top = ((target.inside || target.after ? r.bottom : r.top) + window.scrollY - 2) + 'px';
    line.style.left = (r.left + window.scrollX) + 'px';
    line.style.width = r.width + 'px';
    line.hidden = false;
  }
  function endDrag() {
    doc.pressed = null;
    if (doc.drag && doc.drag.node) doc.drag.node.classList.remove('ppme-dragging');
    doc.drag = null;
    if (doc.dropLine) doc.dropLine.hidden = true;
  }
  area.addEventListener('dragover', function (e) {
    if (!doc.on || doc.reading) return;
    if (!doc.drag) {
      var ft = hasFiles(e) && fileTarget(e);
      if (!ft) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      buildTools();
      if (ft.ref) showDrop({ ref: ft.ref, after: ft.after }); else doc.dropLine.hidden = true;
      return;
    }
    var target = dropTarget(e);
    doc.dropAt = target;
    if (!target) { doc.dropLine.hidden = true; return; }
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    showDrop(target);
  });
  area.addEventListener('drop', function (e) {
    if (!doc.on || doc.reading) return;
    if (!doc.drag) {
      // de l'extérieur, seules des images se déposent dans le mémo
      if (!secOf(e.target)) return;
      e.preventDefault();
      if (doc.dropLine) doc.dropLine.hidden = true;
      var ft = hasFiles(e) && fileTarget(e);
      if (ft) addImages(e.dataTransfer.files, ft.sec, ft.ref ? (ft.after ? { after: ft.ref } : { before: ft.ref }) : null);
      return;
    }
    e.preventDefault();
    var target = doc.dropAt || dropTarget(e), node = doc.drag.node;
    endDrag();
    var from = secOf(node), to = target && secOf(target.ref);
    if (!target || !from || !to) return;
    change(from === to ? [from.id] : [from.id, to.id], function () {
      if (target.inside) target.ref.appendChild(node);
      else target.ref.parentNode.insertBefore(node, target.after ? target.ref.nextSibling : target.ref);
    });
    flash(node);
  });

  area.addEventListener('dragleave', function (e) {
    if (!doc.drag && doc.dropLine && (!e.relatedTarget || !area.contains(e.relatedTarget))) doc.dropLine.hidden = true;
  });

  /* ── les images et les vidéos (10/10, v9) ──────────────────────────────────
   * Insérer une image (bouton, Ctrl+V, glisser un fichier) ou une vidéo YouTube, Vimeo, Loom ;
   * un clic sur une image la sélectionne : poignées pour l'agrandir ou la réduire (le texte
   * qui l'entoure prend la place), place (à gauche ou à droite avec le texte autour, centrée),
   * recadrage, légende, agrandissement plein écran. À côté du texte (colonne image des mémos
   * générés), la taille de l'image règle le partage avec la colonne de texte. Une vidéo n'est
   * jamais du code envoyé au serveur : il bâtit lui-même le cadre depuis son identifiant. */
  var EMBED_ALLOW = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
  var EMBED_BOX = 'position:relative;width:100%;aspect-ratio:16/9;background:#0B3B2C;border-radius:10px;overflow:hidden';
  var EMBED_FRAME = 'position:absolute;inset:0;width:100%;height:100%;border:0';
  var FIG_ALIGN = { left: 'float:left;margin:4px 22px 12px 0', right: 'float:right;margin:4px 0 12px 22px', center: 'float:none;margin:16px auto' };
  var FIG_IMG = 'display:block;width:100%;height:auto;border-radius:8px';
  var STICKY_FRAME = 'border-radius:10px;border:1px solid #DCE5DF;box-shadow:0 2px 8px rgba(11,59,44,.1)';

  function cockpitOrigin() {
    if (!EMBED || window.parent === window) return '';
    var m = /^(https:\/\/(www\.)?proplace\.co|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)(\/|$)/.exec(document.referrer || '');
    return m ? m[1] : '';
  }
  function videoOf(url) {
    var u;
    try { u = new URL(String(url || '').trim()); } catch (_) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    var h = u.hostname.replace(/^(www|m)\./, ''), m, id = '';
    if (h === 'youtu.be') { m = /^\/([\w-]{11})(\/|$)/.exec(u.pathname); id = m ? m[1] : ''; }
    else if (h === 'youtube.com' || h === 'music.youtube.com' || h === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
      else { m = /^\/(embed|shorts|live|v)\/([\w-]{11})(\/|$)/.exec(u.pathname); id = m ? m[2] : ''; }
    }
    if (/^[\w-]{11}$/.test(id)) {
      var t = String(u.searchParams.get('t') || u.searchParams.get('start') || ''), s = 0;
      var hms = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(t);
      if (t && hms) s = (+hms[1] || 0) * 3600 + (+hms[2] || 0) * 60 + (+hms[3] || 0);
      s = s > 0 && s < 86400 ? s : 0;
      return { kind: 'youtube', id: id, start: s, label: 'YouTube', title: en ? 'YouTube video' : 'Vidéo YouTube',
        src: 'https://www.youtube-nocookie.com/embed/' + id + (s ? '?start=' + s : ''),
        watch: 'https://www.youtube.com/watch?v=' + id + (s ? '&t=' + s + 's' : '') };
    }
    if (h === 'vimeo.com' || h === 'player.vimeo.com') {
      m = /\/(?:video\/)?(\d{5,12})(?:\/|$)/.exec(u.pathname);
      if (m) return { kind: 'vimeo', id: m[1], label: 'Vimeo', title: en ? 'Vimeo video' : 'Vidéo Vimeo',
        src: 'https://player.vimeo.com/video/' + m[1], watch: 'https://vimeo.com/' + m[1] };
    }
    if (h === 'loom.com') {
      m = /^\/(?:share|embed)\/([a-f0-9]{32})(?:\/|$)/.exec(u.pathname);
      if (m) return { kind: 'loom', id: m[1], label: 'Loom', title: en ? 'Loom video' : 'Vidéo Loom',
        src: 'https://www.loom.com/embed/' + m[1], watch: 'https://www.loom.com/share/' + m[1] };
    }
    return null;
  }
  function pct(x) { return (Math.round(x * 100) / 100) + '%'; }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }

  /* insérer : après le bloc du curseur (un paragraphe vide est remplacé) */
  function anchorBlock(sec) {
    var cur = caretEl();
    if (!cur || !sec.contains(cur)) return null;
    var a = cur.closest('table, ul, ol') || cur.closest(BLOC);
    if (a && sec.contains(a) && a !== sec) return blockOf(a, sec) || a;
    var t = cur.closest('.section-title, h2');
    return t && sec.contains(t) ? t : null;
  }
  // at = {after: bloc} (un paragraphe vide est remplacé), {before: bloc}, {replace: bloc} ou rien (fin de section)
  function placeBlock(sec, node, at) {
    var ref = at && (at.after || at.before || at.replace);
    if (!ref || !ref.parentNode || !sec.contains(ref)) { sec.appendChild(node); return; }
    if (at.before) ref.parentNode.insertBefore(node, ref);
    else if (at.replace || (ref.matches('p') && !ref.textContent.trim() && !ref.querySelector('img, iframe'))) ref.parentNode.replaceChild(node, ref);
    else ref.parentNode.insertBefore(node, ref.nextSibling);
  }
  function setFigure(fig, width, align) {
    align = FIG_ALIGN[align] ? align : (fig.getAttribute('data-pp-align') || 'center');
    if (!FIG_ALIGN[align]) align = 'center';
    fig.setAttribute('data-pp-align', align);
    fig.setAttribute('style', 'width:' + Math.round(clamp(width, 10, 100)) + '%;max-width:100%;box-sizing:border-box;' + FIG_ALIGN[align]);
  }
  function figWidth(fig) {
    var m = /width:\s*([\d.]+)%/.exec(fig.getAttribute('style') || '');
    return m ? +m[1] : 100;
  }
  function imageFigure(url, nw, nh) {
    var fig = el('figure', { class: 'pp-img' });
    fig.appendChild(el('img', { src: url, alt: '', 'data-pp-nw': String(nw || ''), 'data-pp-nh': String(nh || ''), style: FIG_IMG }));
    return fig;
  }
  function insertImage(sec, at, url, nw, nh) {
    var fig = imageFigure(url, nw, nh);
    change([sec.id], function () {
      placeBlock(sec, fig, at);
      var room = (fig.parentElement && fig.parentElement.clientWidth) || sec.clientWidth || 700;
      setFigure(fig, nw ? clamp(nw / room * 100, 25, 100) : 100, 'center');
      prepareMedia(fig);
    });
    return fig;
  }
  function embedBox(v) {
    var box = el('div', { class: 'pp-embed-box', style: EMBED_BOX });
    box.appendChild(el('iframe', { src: v.src, title: v.title, loading: 'lazy', allow: EMBED_ALLOW, allowfullscreen: '',
      referrerpolicy: 'strict-origin-when-cross-origin', style: EMBED_FRAME }));
    return box;
  }
  function insertVideo(sec, at, v) {
    var fig = el('figure', { class: 'pp-embed', 'data-pp-embed': v.kind + ':' + v.id + (v.start ? ':' + v.start : '') });
    fig.appendChild(embedBox(v));
    var cap = el('figcaption');
    cap.appendChild(el('a', { href: v.watch, target: '_blank', rel: 'noopener noreferrer' }, D.videoOn + v.label));
    fig.appendChild(cap);
    change([sec.id], function () { placeBlock(sec, fig, at); setFigure(fig, 100, 'center'); prepareMedia(fig); });
    flash(fig);
    return fig;
  }
  function askVideo(sec, at) {
    var url = window.prompt(D.videoAsk, 'https://');
    if (!url || url === 'https://') return;
    var v = videoOf(url);
    if (!v) { toast(D.videoBad); return; }
    insertVideo(sec, at, v);
  }

  /* envoyer une image : réduite à 2400 px avant l'envoi, réécrite sans métadonnées par le serveur */
  function readAsUrl(file) {
    return new Promise(function (ok, ko) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result || '')); };
      r.onerror = function () { ko(new Error(D.notImage)); };
      r.readAsDataURL(file);
    });
  }
  function loadImage(src) {
    return new Promise(function (ok, ko) {
      var i = new Image();
      i.onload = function () { ok(i); };
      i.onerror = function () { ko(new Error(D.notImage)); };
      i.src = src;
    });
  }
  function uploadImage(file) {
    if (!file || !/^image\/(png|jpe?g|gif|webp|bmp)$/i.test(file.type || '')) return Promise.reject(new Error(D.notImage));
    if (file.size > 20 * 1024 * 1024) return Promise.reject(new Error(D.tooBig));
    return readAsUrl(file).then(function (data) {
      return loadImage(data).then(function (img) {
        var w = img.naturalWidth, h = img.naturalHeight, max = 2400;
        if (Math.max(w, h) <= max && data.length < 4e6) return data;
        var k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k));
        c.height = Math.max(1, Math.round(h * k));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL(/jpe?g/i.test(file.type) ? 'image/jpeg' : 'image/png', 0.88);
      });
    }).then(function (data) { return api('/images', 'POST', { data: data }); }).then(function (j) {
      if (!j.ok || !j.name) throw new Error(j.detail || j.error || j.status || '?');
      return { url: API + '/images/' + j.name, w: j.width, h: j.height };
    });
  }
  function addImages(files, sec, at) {
    var list = Array.prototype.filter.call(files || [], function (f) { return /^image\//i.test(f.type || ''); }).slice(0, 8);
    if (!list.length) return false;
    var after = null;
    toast(D.uploading);
    list.reduce(function (p, f) {
      return p.then(function () { return uploadImage(f); }).then(function (r) {
        if (!sec.isConnected || !doc.on) return;
        after = insertImage(sec, after && after.isConnected ? { after: after } : at, r.url, r.w, r.h);
        var old = document.querySelector('.ppme-toast');
        if (old) old.remove();
        flash(after);
      }, function (e) { toast(D.uploadErr + ((e && e.message) || e)); });
    }, Promise.resolve()).then(function () { if (after && after.isConnected) selectMedia(mediaOf(after)); });
    return true;
  }
  function pickImages(sec, at) {
    var input = el('input', { type: 'file', accept: 'image/png,image/jpeg,image/gif,image/webp', multiple: '', hidden: '' });
    input.addEventListener('change', function () { addImages(input.files, sec, at); input.remove(); });
    document.body.appendChild(input);
    input.click();
  }
  function askImageUrl(sec, at) {
    var url = window.prompt(D.imgUrlAsk, 'https://');
    if (!url || !/^https:\/\/\S+$/i.test(url)) return;
    loadImage(url).then(function (img) {
      selectMedia(mediaOf(insertImage(sec, at, url, img.naturalWidth, img.naturalHeight)));
    }, function () { toast(D.notImage); });
  }
  function imageMenu(button, sec) {
    var at = { after: anchorBlock(sec) };
    openMenu([
      [D.imgFile, function () { pickImages(sec, at); }],
      [D.imgUrl, function () { askImageUrl(sec, at); }],
      [D.imgTip, function () {}, true, 'ppme-tip']
    ], button, null, 'insert');
  }
  function clipboardImages(cd) {
    var out = [];
    Array.prototype.forEach.call((cd && cd.items) || [], function (it) {
      if (it.kind === 'file' && /^image\//i.test(it.type || '')) { var f = it.getAsFile(); if (f) out.push(f); }
    });
    if (!out.length && cd && cd.files) Array.prototype.forEach.call(cd.files, function (f) { if (/^image\//i.test(f.type || '')) out.push(f); });
    return out;
  }
  function hasFiles(e) {
    var t = e.dataTransfer && e.dataTransfer.types;
    return !!t && Array.prototype.indexOf.call(t, 'Files') >= 0;
  }
  // le bloc sous le pointeur, pour y déposer un fichier (avant ou après lui)
  function fileTarget(e) {
    var t = e.target && e.target.nodeType === 1 ? e.target : (e.target && e.target.parentElement);
    var sec = secOf(t);
    if (!sec || !t) return null;
    var cand = t.closest(BLOC);
    var outer = cand && cand.closest('table, ul, ol');
    if (outer && sec.contains(outer)) cand = outer;
    if (cand && sec.contains(cand) && cand !== sec) cand = blockOf(cand, sec) || cand;
    if (!cand || cand === sec || !sec.contains(cand)) {
      var title = t.closest('.section-title');
      return title && sec.contains(title) ? { sec: sec, ref: title, after: true } : { sec: sec, ref: null };
    }
    var r = cand.getBoundingClientRect();
    return { sec: sec, ref: cand, after: e.clientY > r.top + r.height / 2 };
  }

  /* une image ou une vidéo du mémo, telle que les outils la travaillent */
  function mediaOf(node) {
    if (!node || node.nodeType !== 1 || !node.closest || node.closest('.ppme-ui')) return null;
    var sec = secOf(node);
    if (!sec) return null;
    var fig = node.closest('figure.pp-img, figure.pp-embed');
    if (fig && sec.contains(fig)) return { kind: fig.classList.contains('pp-embed') ? 'embed' : 'figure', el: fig, img: fig.querySelector('img'), sec: sec };
    var img = node.closest('img');
    if (!img || !sec.contains(img) || img.closest('[data-pp-island]')) return null;
    var col = img.closest('.img-col'), split = col && col.parentElement;
    if (col && split && split.classList.contains('split-container') && sec.contains(split)) return { kind: 'split', el: col, img: img, split: split, sec: sec };
    return { kind: 'img', el: img, img: img, sec: sec };
  }
  function prepareMedia(root) {
    var all = root.matches && root.matches('figure.pp-img, figure.pp-embed, .split-container > .img-col') ? [root] : [];
    all = all.concat(Array.prototype.slice.call(root.querySelectorAll('figure.pp-img, figure.pp-embed, .split-container > .img-col')));
    all.forEach(function (n) {
      n.setAttribute('contenteditable', 'false');
      Array.prototype.forEach.call(n.querySelectorAll('img'), function (i) { i.setAttribute('draggable', 'false'); });
      var cap = n.querySelector(':scope > figcaption');
      if (cap) cap.setAttribute('contenteditable', 'true');
    });
  }
  function stacked(m) {
    return m.kind === 'split' && window.getComputedStyle(m.split).flexDirection.indexOf('column') === 0;
  }
  function visual(m) {
    if (m.kind === 'embed') return m.el.querySelector('.pp-embed-box') || m.el;
    var img = m.img;
    return (img && img.parentElement && img.parentElement.classList.contains('pp-crop')) ? img.parentElement : (img || m.el);
  }
  function buildMediaUi() {
    if (doc.mbox) return;
    var box = el('div', { class: 'ppme-ui ppme-msel', hidden: '' });
    ['nw', 'ne', 'sw', 'se', 'w', 'e'].forEach(function (h) {
      var k = el('span', { class: 'ppme-mh ppme-mh-' + h, 'data-h': h, title: D.resizeHint });
      k.addEventListener('pointerdown', function (e) { startResize(e, h, k); });
      box.appendChild(k);
    });
    box.appendChild(el('span', { class: 'ppme-msize', hidden: '' }));
    var bar = el('div', { class: 'ppme-ui ppme-mbar', role: 'toolbar', hidden: '' });
    bar.addEventListener('mousedown', function (e) { e.preventDefault(); });
    bar.addEventListener('click', mediaAction);
    document.body.appendChild(box);
    document.body.appendChild(bar);
    doc.mbox = box;
    doc.mbar = bar;
    var later = function () { if (doc.sel || doc.cropping) { cancelAnimationFrame(doc.mraf); doc.mraf = requestAnimationFrame(placeMedia); } };
    window.addEventListener('scroll', later, true);
    window.addEventListener('resize', later);
  }
  function mediaButtons(m) {
    var sizes = m.kind === 'split' ? [25, 33, 40, 50] : [25, 50, 75, 100];
    var b = [];
    if (m.img) b.push(['zoom', D.zoom, D.zoomHint]);
    if (m.kind === 'figure' || m.kind === 'embed') {
      b.push(['sep'], ['align-left', '◧', D.alignLeft], ['align-center', '▣', D.alignCenter], ['align-right', '◨', D.alignRight]);
    }
    if (m.kind === 'split') b.push(['sep'], ['side', '⇄', m.split.getAttribute('data-pp-img-side') === 'left' ? D.sideRight : D.sideLeft]);
    if (m.kind !== 'img' && !stacked(m)) {
      b.push(['sep']);
      sizes.forEach(function (s) { b.push(['size-' + s, s + ' %', D.sizeTo(s)]); });
    }
    if (m.img && m.kind !== 'img') b.push(['sep'], ['crop', D.crop, D.cropHint]);
    if (m.kind === 'figure' || m.kind === 'embed') b.push(['caption', D.caption, D.captionHint]);
    if (m.kind !== 'img' && m.kind !== 'embed') b.push(['reset', '↺', D.reset]);
    b.push(['sep'], ['remove', '🗑', D.removeMedia, 'danger']);
    return b;
  }
  function renderMediaBar(cropping) {
    var bar = doc.mbar, m = doc.sel;
    while (bar.firstChild) bar.removeChild(bar.firstChild);
    var items = cropping ? [['crop-ok', D.cropOk, '', 'go'], ['crop-none', D.cropNone], ['crop-cancel', D.cropCancel]] : mediaButtons(m);
    items.forEach(function (it) {
      if (it[0] === 'sep') { bar.appendChild(el('span', { class: 'ppme-msep' })); return; }
      var x = el('button', { type: 'button', 'data-m': it[0], title: it[2] || it[1], class: it[3] || '' }, it[1]);
      if (it[0] === 'align-' + (m.el.getAttribute('data-pp-align') || 'center') && (m.kind === 'figure' || m.kind === 'embed')) x.classList.add('on');
      bar.appendChild(x);
    });
  }
  function selectMedia(m) {
    if (!m || !doc.on || doc.reading) return;
    buildMediaUi();
    if (doc.sel && doc.sel.el !== m.el) doc.sel.el.classList.remove('ppme-sel-on');
    closeTyping();
    hideTools();
    doc.sel = m;
    m.el.classList.add('ppme-sel-on');
    renderMediaBar(false);
    doc.mbox.hidden = false;
    doc.mbar.hidden = false;
    placeMedia();
  }
  function unselectMedia() {
    if (doc.cropping) endCrop(false);
    if (doc.sel) doc.sel.el.classList.remove('ppme-sel-on');
    doc.sel = null;
    if (doc.mbox) { doc.mbox.hidden = true; doc.mbar.hidden = true; }
  }
  function placeMedia() {
    var m = doc.sel;
    if (!m || !doc.mbox) return;
    if (!m.el.isConnected || !m.sec.isConnected) { unselectMedia(); return; }
    var r = (doc.cropping ? m.img : visual(m)).getBoundingClientRect();
    var sx = window.scrollX, sy = window.scrollY, box = doc.mbox;
    box.style.top = (r.top + sy) + 'px';
    box.style.left = (r.left + sx) + 'px';
    box.style.width = r.width + 'px';
    box.style.height = r.height + 'px';
    box.classList.toggle('ppme-noresize', !!doc.cropping || m.kind === 'img' || stacked(m));
    var bar = doc.mbar, bh = bar.offsetHeight || 34, bw = bar.offsetWidth || 300;
    var top = r.top - bh - 10 >= 4 ? r.top - bh - 10 : Math.min(r.bottom + 10, window.innerHeight - bh - 4);
    bar.style.top = (Math.max(4, top) + sy) + 'px';
    bar.style.left = (clamp(r.left + r.width / 2 - bw / 2, 6, document.documentElement.clientWidth - bw - 6) + sx) + 'px';
    if (doc.cropping) placeCrop();
  }
  function edit(m, fn) {
    change([m.sec.id], fn);
    placeMedia();
  }
  function mediaAction(e) {
    var b = e.target.closest('button[data-m]'), m = doc.sel;
    if (!b || !m) return;
    var what = b.getAttribute('data-m');
    if (what === 'crop-ok') { endCrop(true); return; }
    if (what === 'crop-none') { doc.cropping.c = [0, 0, 0, 0]; endCrop(true); return; }
    if (what === 'crop-cancel') { endCrop(false); return; }
    if (what === 'zoom') { zoomImage(m.img); return; }
    if (what === 'crop') { startCrop(); return; }
    if (what === 'remove') {
      var gone = m.el;
      unselectMedia();
      change([m.sec.id], function () { gone.parentNode.removeChild(gone); });
      toast(D.removed, [{ label: D.undoBtn, run: undo }]);
      return;
    }
    if (what.indexOf('align-') === 0) { edit(m, function () { setFigure(m.el, figWidth(m.el), what.slice(6)); }); renderMediaBar(false); placeMedia(); return; }
    if (what === 'side') {
      edit(m, function () {
        if (m.split.getAttribute('data-pp-img-side') === 'left') m.split.removeAttribute('data-pp-img-side');
        else m.split.setAttribute('data-pp-img-side', 'left');
      });
      renderMediaBar(false);
      placeMedia();
      return;
    }
    if (what.indexOf('size-') === 0) {
      var s = +what.slice(5);
      edit(m, function () { if (m.kind === 'split') setSplit(m, s); else setFigure(m.el, s); });
      return;
    }
    if (what === 'caption') {
      var cap = m.el.querySelector(':scope > figcaption');
      if (cap && !cap.textContent.trim()) { edit(m, function () { cap.parentNode.removeChild(cap); }); return; }
      if (!cap) {
        cap = el('figcaption', { contenteditable: 'true' }, D.captionPh);
        edit(m, function () { m.el.appendChild(cap); });
      }
      unselectMedia();
      selectText(cap);
      return;
    }
    if (what === 'reset') {
      edit(m, function () {
        if (m.img) applyCrop(m.img, null, m.kind);
        if (m.kind === 'split') { m.split.style.removeProperty('--pp-img-w'); m.split.removeAttribute('data-pp-img-side'); if (!m.split.getAttribute('style')) m.split.removeAttribute('style'); }
        else {
          var nw = +(m.img && (m.img.getAttribute('data-pp-nw') || m.img.naturalWidth)) || 0;
          var room = (m.el.parentElement && m.el.parentElement.clientWidth) || 700;
          setFigure(m.el, nw ? clamp(nw / room * 100, 25, 100) : 100, 'center');
        }
      });
      renderMediaBar(false);
    }
  }
  // à côté du texte : la part de la colonne image (le texte prend le reste)
  function setSplit(m, p) {
    m.split.style.setProperty('--pp-img-w', Math.round(clamp(p, 20, 70)) + '%');
  }
  function startResize(e, h, handle) {
    var m = doc.sel;
    if (!m || doc.cropping || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    closeTyping();
    var before = snap([m.sec.id]);
    // la taille suit le déplacement du pointeur depuis la prise (les colonnes d'un mémo ne
    // remplissent pas toujours leur conteneur : un calcul depuis son bord se trompait)
    var w0 = m.el.getBoundingClientRect().width, x0 = e.clientX;
    var ref = (m.kind === 'split' ? m.split : (m.el.parentElement || m.sec)).getBoundingClientRect();
    var center = m.kind !== 'split' && (m.el.getAttribute('data-pp-align') || 'center') === 'center';
    var east = /e/.test(h);
    var badge = doc.mbox.querySelector('.ppme-msize'), moved = false;
    try { handle.setPointerCapture(e.pointerId); } catch (_) { /* navigateur ancien */ }
    var move = function (ev) {
      var dx = (ev.clientX - x0) * (east ? 1 : -1) * (center ? 2 : 1), p;
      if (m.kind === 'split') {
        p = clamp((w0 + dx) / Math.max(1, ref.width) * 100, 20, 70);
        setSplit(m, p);
      } else {
        p = clamp((w0 + dx) / Math.max(1, ref.width) * 100, 10, 100);
        setFigure(m.el, p);
      }
      moved = true;
      badge.hidden = false;
      badge.textContent = Math.round(p) + ' %';
      placeMedia();
    };
    var up = function () {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      badge.hidden = true;
      if (!moved) return;
      remember({ before: before, after: snap([m.sec.id]) });
      doc.touched[m.sec.id] = true;
      afterChange();
      placeMedia();
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  }

  /* recadrer : l'image entière, le cadre gardé en clair, les bords se tirent (le cadre se déplace) */
  function cropOf(img) {
    var c = String(img.getAttribute('data-pp-crop') || '').split(',').map(Number);
    return c.length === 4 && c.every(function (x) { return x >= 0 && x < 1; }) ? c : [0, 0, 0, 0];
  }
  function restoreImg(img, kind) {
    if (kind === 'split' || img.classList.contains('sticky-img')) img.removeAttribute('style');
    else img.setAttribute('style', FIG_IMG);
  }
  function applyCrop(img, c, kind) {
    var wrap = img.parentElement && img.parentElement.classList.contains('pp-crop') ? img.parentElement : null;
    if (!c || c[0] + c[1] + c[2] + c[3] < 0.004) {
      if (wrap) { wrap.parentNode.insertBefore(img, wrap); wrap.parentNode.removeChild(wrap); }
      img.removeAttribute('data-pp-crop');
      restoreImg(img, kind);
      return;
    }
    var nw = +img.getAttribute('data-pp-nw') || img.naturalWidth, nh = +img.getAttribute('data-pp-nh') || img.naturalHeight;
    if (!nw || !nh) return;
    if (!wrap) { wrap = el('span', { class: 'pp-crop' }); img.parentNode.insertBefore(wrap, img); wrap.appendChild(img); }
    var cw = 1 - c[0] - c[2], ch = 1 - c[1] - c[3];
    var frame = kind === 'split' || img.classList.contains('sticky-img') ? STICKY_FRAME : 'border-radius:8px';
    wrap.setAttribute('style', 'display:block;overflow:hidden;line-height:0;aspect-ratio:' + Math.round(cw * nw) + '/' + Math.round(ch * nh) + ';' + frame);
    img.setAttribute('style', 'display:block;max-width:none;height:auto;width:' + pct(100 / cw) + ';margin-left:' + pct(-100 * c[0] / cw)
      + ';margin-top:' + pct(-100 * c[1] * nh / (cw * nw)) + ';border:0;border-radius:0;box-shadow:none');
    img.setAttribute('data-pp-crop', c.map(function (x) { return +x.toFixed(4); }).join(','));
    img.setAttribute('data-pp-nw', String(nw));
    img.setAttribute('data-pp-nh', String(nh));
  }
  function startCrop() {
    var m = doc.sel, img = m && m.img;
    if (!img || !img.naturalWidth) return;
    closeTyping();
    doc.cropping = { m: m, before: snap([m.sec.id]), was: cropOf(img), c: cropOf(img).slice() };
    applyCrop(img, null, m.kind);
    var layer = el('div', { class: 'ppme-ui ppme-crop' }), rect = el('div', { class: 'ppme-crop-rect' });
    var shade = el('div', { class: 'ppme-crop-shade' }), hole = el('div', { class: 'ppme-crop-hole' });
    shade.appendChild(hole);
    layer.appendChild(shade);
    ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'].forEach(function (h) {
      var k = el('span', { class: 'ppme-ch ppme-ch-' + h, 'data-h': h });
      k.addEventListener('pointerdown', function (e) { dragCrop(e, h, k); });
      rect.appendChild(k);
    });
    rect.addEventListener('pointerdown', function (e) { if (e.target === rect) dragCrop(e, 'move', rect); });
    layer.appendChild(rect);
    document.body.appendChild(layer);
    doc.cropping.layer = layer;
    doc.cropping.rect = rect;
    doc.cropping.hole = hole;
    renderMediaBar(true);
    placeMedia();
  }
  function placeCrop() {
    var k = doc.cropping, r = k.m.img.getBoundingClientRect(), c = k.c;
    var L = k.layer.style;
    L.top = (r.top + window.scrollY) + 'px';
    L.left = (r.left + window.scrollX) + 'px';
    L.width = r.width + 'px';
    L.height = r.height + 'px';
    [k.rect.style, k.hole.style].forEach(function (R) {
      R.left = (c[0] * 100) + '%';
      R.top = (c[1] * 100) + '%';
      R.right = (c[2] * 100) + '%';
      R.bottom = (c[3] * 100) + '%';
    });
  }
  function dragCrop(e, h, node) {
    var k = doc.cropping;
    if (!k || e.button > 0) return;
    e.preventDefault();
    e.stopPropagation();
    var r = k.m.img.getBoundingClientRect(), start = k.c.slice(), x0 = e.clientX, y0 = e.clientY, MIN = 0.08;
    try { node.setPointerCapture(e.pointerId); } catch (_) { /* navigateur ancien */ }
    var move = function (ev) {
      var dx = (ev.clientX - x0) / r.width, dy = (ev.clientY - y0) / r.height, c = start.slice();
      if (h === 'move') {
        dx = clamp(dx, -start[0], start[2]);
        dy = clamp(dy, -start[1], start[3]);
        c = [start[0] + dx, start[1] + dy, start[2] - dx, start[3] - dy];
      } else {
        if (/w/.test(h)) c[0] = clamp(start[0] + dx, 0, 1 - c[2] - MIN);
        if (/e/.test(h)) c[2] = clamp(start[2] - dx, 0, 1 - c[0] - MIN);
        if (/n/.test(h)) c[1] = clamp(start[1] + dy, 0, 1 - c[3] - MIN);
        if (/s/.test(h)) c[3] = clamp(start[3] - dy, 0, 1 - c[1] - MIN);
      }
      k.c = c;
      placeCrop();
    };
    var up = function () {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
  }
  function endCrop(keep) {
    var k = doc.cropping;
    if (!k) return;
    doc.cropping = null;
    if (k.layer) k.layer.remove();
    var img = k.m.img;
    if (!img.isConnected) return;
    applyCrop(img, keep ? k.c : k.was, k.m.kind);
    var changed = keep && k.c.join(',') !== k.was.join(',');
    if (changed) {
      remember({ before: k.before, after: snap([k.m.sec.id]) });
      doc.touched[k.m.sec.id] = true;
      afterChange();
    }
    if (doc.sel) { renderMediaBar(false); placeMedia(); }
  }

  /* agrandir : en plein écran — dans le cockpit, par-dessus tout le cockpit */
  function zoomImage(img) {
    if (!img) return;
    var src = img.currentSrc || img.src || '', alt = img.getAttribute('alt') || '', origin = cockpitOrigin();
    if (origin && /^https:\/\//.test(src)) {
      try { window.parent.postMessage({ type: 'proplace:memo:image', record: record, src: src, alt: alt }, origin); return; } catch (_) { /* repli dans la page */ }
    }
    var lb = el('div', { class: 'ppme-ui ppme-lightbox', role: 'dialog', 'aria-label': alt || D.zoom });
    lb.appendChild(el('img', { src: src, alt: alt }));
    var x = el('button', { type: 'button', class: 'ppme-lb-x', 'aria-label': T.close }, '×');
    lb.appendChild(x);
    var key = function (ev) { if (ev.key === 'Escape') { ev.stopPropagation(); close(); } };
    var close = function () { lb.remove(); document.removeEventListener('keydown', key, true); };
    lb.addEventListener('click', close);
    document.addEventListener('keydown', key, true);
    document.body.appendChild(lb);
  }

  /* le contenu du dossier, dans la barre latérale (à la place du menu, le temps de l'édition) */
  function renderReaderRail() {
    if (!doc.rail) {
      doc.rail = el('nav', { class: 'ppme-ui ppme-rail ppme-railpop', 'aria-label': D.outline });
      doc.rail.addEventListener('click', function (e) {
        var go = e.target.closest('[data-go]');
        if (!go) return;
        var target = go.getAttribute('data-go') ? byId(go.getAttribute('data-go')) : area;
        if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
        doc.railOpen = false;
        doc.rail.hidden = true;
      });
    }
    var railHost = editorial && doc.barShell ? doc.barShell : doc.bar;
    if (railHost && doc.rail.parentNode !== railHost) railHost.appendChild(doc.rail);
    doc.rail.hidden = !doc.railOpen;
    doc.rail.innerHTML = '';
    var h = el('div', { class: 'ppme-rail-h' });
    h.appendChild(el('b', {}, D.outline));
    doc.rail.appendChild(h);
    var ol = el('ol');
    var add = function (id, title) {
      var li = el('li');
      li.appendChild(el('button', { type: 'button', class: 'ppme-rail-t', 'data-go': id }, title));
      ol.appendChild(li);
    };
    add('', D.cover);
    sections().forEach(function (sec, i) { add(sec.id, (i + 1) + '. ' + titleOf(sec)); });
    doc.rail.appendChild(ol);
  }
  function renderRail() {
    if (READER) { renderReaderRail(); return; }
    if (!doc.on) return;
    var sb = document.querySelector('.sidebar');
    if (!doc.rail) {
      doc.rail = el('nav', { class: 'ppme-ui ppme-rail', 'aria-label': D.rail });
      doc.rail.addEventListener('click', railClick);
      doc.rail.addEventListener('change', railChange);
      doc.rail.addEventListener('dragstart', railDragStart);
      doc.rail.addEventListener('dragover', railDragOver);
      doc.rail.addEventListener('drop', railDrop);
      doc.rail.addEventListener('dragend', railDragEnd);
    }
    if (EMBED) {
      if (doc.bar && doc.rail.parentNode !== doc.bar) doc.bar.appendChild(doc.rail);
      doc.rail.classList.add('ppme-railpop');
      doc.rail.hidden = !doc.railOpen;
    } else {
      if (sb && doc.rail.parentNode !== sb) {
        var fund = sb.querySelector(':scope > .ppme-account') || sb.querySelector(':scope > .sidebar-fund-link');
        sb.insertBefore(doc.rail, fund ? fund.nextSibling : sb.firstChild);
      } else if (!sb && !doc.rail.parentNode) area.parentNode.insertBefore(doc.rail, area);
      doc.rail.hidden = false;
    }
    var r = doc.rail;
    r.innerHTML = '';
    var h = el('div', { class: 'ppme-rail-h' });
    h.appendChild(el('b', {}, D.rail));
    h.appendChild(el('span', {}, D.railHint));
    r.appendChild(h);
    var ol = el('ol');
    ol.appendChild(railRow({ title: D.cover, fixed: true }));
    sections().forEach(function (sec, i) { ol.appendChild(railRow({ id: sec.id, title: titleOf(sec), n: i + 1 })); });
    var card = contactCard();
    if (card) {
      var label = document.getElementById('fiche-contact');
      ol.appendChild(railRow({ id: 'fiche-contact', title: label ? label.textContent.replace(/\s+/g, ' ').trim() : 'Contact', contact: true }));
    }
    r.appendChild(ol);
    var addBtn = el('button', { type: 'button', class: 'ppme-rail-add', 'data-add': '1' }, D.addSection);
    r.appendChild(addBtn);
    if (state.role && !state.preview) r.appendChild(templateBlock());      // 16/10 — les modèles de mémo du fonds
  }
  function railRow(o) {
    var li = el('li', { class: (o.fixed ? 'fixed' : '') + (o.id && !inPdf(o.id) ? ' off' : '') });
    var movable = o.id && !o.contact;
    if (movable) { li.setAttribute('draggable', 'true'); li.setAttribute('data-sid', o.id); }
    li.appendChild(el('span', { class: 'ppme-rgrip', 'aria-hidden': 'true', title: movable ? D.drag : '' }, movable ? '⋮⋮' : ''));
    var cb = el('input', { type: 'checkbox', 'aria-label': o.title });
    cb.checked = o.fixed ? true : inPdf(o.id);
    if (o.fixed) cb.disabled = true; else cb.setAttribute('data-pdf', o.id);
    li.appendChild(cb);
    li.appendChild(el('button', { type: 'button', class: 'ppme-rail-t', 'data-go': o.id || '' }, (o.n ? o.n + '. ' : '') + o.title));
    if (movable) li.appendChild(el('button', { type: 'button', class: 'ppme-rail-more', 'data-more': o.id, title: D.more, 'aria-label': D.more }, '⋯'));
    return li;
  }
  function railClick(e) {
    var go = e.target.closest('[data-go]'), more = e.target.closest('[data-more]');
    if (e.target.closest('[data-add]')) { addSection(null); return; }
    var tb = e.target.closest('[data-tpl]');
    if (tb) { if (tb.getAttribute('data-tpl') === 'save') openSaveTemplate(); else openApplyTemplate(); return; }
    if (more) { sectionMenu(more.getAttribute('data-more'), more); return; }
    if (!go) return;
    var id = go.getAttribute('data-go');
    var target = !id ? area : id === 'fiche-contact' ? contactCard() : byId(id);
    if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (EMBED) { doc.railOpen = false; doc.rail.hidden = true; }
  }
  function railChange(e) {
    var cb = e.target.closest('input[data-pdf]');
    if (!cb) return;
    var id = cb.getAttribute('data-pdf'), on = cb.checked;
    change([], function () { doc.print[id] = on; });
  }
  function railDragStart(e) {
    var li = e.target.closest && e.target.closest('li[data-sid]');
    if (!li) return;
    doc.railDrag = li.getAttribute('data-sid');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', 'ppme-section');
    li.classList.add('ppme-dragging');
  }
  function railOver(e) {
    var li = e.target.closest && e.target.closest('li[data-sid]');
    if (!li || !doc.railDrag || li.getAttribute('data-sid') === doc.railDrag) return null;
    var r = li.getBoundingClientRect();
    return { li: li, after: e.clientY > r.top + r.height / 2 };
  }
  function railDragOver(e) {
    if (!doc.railDrag) return;
    var o = railOver(e);
    Array.prototype.forEach.call(doc.rail.querySelectorAll('.ppme-over-top, .ppme-over-bottom'), function (n) { n.classList.remove('ppme-over-top', 'ppme-over-bottom'); });
    if (!o) return;
    e.preventDefault();
    o.li.classList.add(o.after ? 'ppme-over-bottom' : 'ppme-over-top');
  }
  function railDrop(e) {
    var o = railOver(e), sid = doc.railDrag;
    railDragEnd();
    if (!o || !sid) return;
    e.preventDefault();
    var ids = order().filter(function (x) { return x !== sid; });
    moveSection(sid, ids.indexOf(o.li.getAttribute('data-sid')) + (o.after ? 1 : 0));
  }
  function railDragEnd() {
    doc.railDrag = '';
    if (!doc.rail) return;
    Array.prototype.forEach.call(doc.rail.querySelectorAll('.ppme-dragging, .ppme-over-top, .ppme-over-bottom'), function (n) {
      n.classList.remove('ppme-dragging', 'ppme-over-top', 'ppme-over-bottom');
    });
  }
  function sectionMenu(sid, anchor) {
    if (!byId(sid)) return;
    var ids = order(), i = ids.indexOf(sid);
    openMenu([
      [D.top, function () { moveSection(sid, 0); }, i === 0],
      [D.up, function () { moveSection(sid, i - 1); }, i === 0],
      [D.down, function () { moveSection(sid, i + 1); }, i === ids.length - 1],
      [D.rename, function () { renameSection(sid); }],
      [D.addAfter, function () { addSection(sid); }],
      [inPdf(sid) ? D.removeSec : D.putBack, function () { toggleSectionPdf(sid); }],
      [D.deleteSec, function () { deleteSection(sid); }, false, 'danger']
    ], anchor, null, 'section');
  }
  // un petit menu sous son bouton : celui d'un bloc (sa poignée) ou d'une section (⋯ du dossier)
  function openMenu(items, anchor, onClose, kind) {
    closeMenu();
    var m = el('div', { class: 'ppme-ui ppme-menu', role: 'menu' });
    m.dataset.kind = kind || 'block';
    items.filter(Boolean).forEach(function (it) {
      var b = el('button', { type: 'button', role: 'menuitem', class: it[3] || '' }, it[0]);
      b.disabled = !!it[2];
      b.onclick = function () { closeMenu(); it[1](); };
      m.appendChild(b);
    });
    m.addEventListener('mousedown', function (e) { e.preventDefault(); });
    m.addEventListener('mouseenter', function () { clearTimeout(doc.hideT); });
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect();
    m.style.top = (r.bottom + window.scrollY + 4) + 'px';
    m.style.left = Math.max(8, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - m.offsetWidth - 8)) + 'px';
    doc.menu = m;
    var outside = function (ev) { if (!m.contains(ev.target) && ev.target !== anchor) closeMenu(); };
    setTimeout(function () { document.addEventListener('mousedown', outside, true); }, 0);
    doc.menuOff = function () { document.removeEventListener('mousedown', outside, true); if (onClose) onClose(); };
  }
  function closeMenu() {
    if (!doc.menu) return;
    doc.menu.remove();
    doc.menu = null;
    var off = doc.menuOff;
    doc.menuOff = null;
    if (off) off();
  }

  /* les liens : ouvrir, modifier, retirer (un clic dans le texte ne suit pas le lien) */
  function openLink(a) {
    var href = a.getAttribute('href') || '';
    if (href.charAt(0) === '#') {
      var t = document.getElementById(href.slice(1));
      if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' });
    } else if (/^https?:\/\//i.test(href)) window.open(href, '_blank', 'noopener');
  }
  function linkPopover() {
    if (!doc.on || doc.reading) { if (doc.linkPop) doc.linkPop.hidden = true; return; }
    var n = caretEl(), a = n && n.closest ? n.closest('a[href]') : null;
    if (!a || !secOf(a)) { if (doc.linkPop) doc.linkPop.hidden = true; return; }
    if (!doc.linkPop) {
      var p = el('div', { class: 'ppme-ui ppme-linkpop', hidden: '' });
      [['open', D.open], ['edit', D.editLink], ['unlink', D.unlink]].forEach(function (x) {
        p.appendChild(el('button', { type: 'button', 'data-link': x[0] }, x[1]));
      });
      p.addEventListener('mousedown', function (e) { e.preventDefault(); });
      p.addEventListener('click', function (e) {
        var b = e.target.closest('[data-link]'), link = doc.linkA, sec = link && secOf(link);
        if (!b || !link || !sec) return;
        var what = b.getAttribute('data-link');
        if (what === 'open') openLink(link);
        else if (what === 'edit') {
          var url = window.prompt(D.linkAsk, link.getAttribute('href') || 'https://');
          if (url && /^(https?:\/\/|#)/i.test(url)) change([sec.id], function () { link.setAttribute('href', url); });
        } else change([sec.id], function () {
          while (link.firstChild) link.parentNode.insertBefore(link.firstChild, link);
          link.parentNode.removeChild(link);
        });
        doc.linkPop.hidden = true;
      });
      document.body.appendChild(p);
      doc.linkPop = p;
    }
    doc.linkA = a;
    var r = a.getBoundingClientRect();
    doc.linkPop.hidden = false;
    doc.linkPop.style.top = (r.bottom + window.scrollY + 6) + 'px';
    doc.linkPop.style.left = Math.max(4, r.left + window.scrollX) + 'px';
  }

  /* les gestes : frappe, raccourcis, collage, survol */
  area.addEventListener('beforeinput', function (e) {
    if (!doc.on || doc.reading || doc.busy) return;
    if (e.inputType === 'historyUndo') { e.preventDefault(); undo(); return; }
    if (e.inputType === 'historyRedo') { e.preventDefault(); redo(); return; }
    var sec = secOf(e.target);
    if (sec) openTyping(sec);
  });
  area.addEventListener('input', function (e) {
    if (!doc.on || doc.reading) return;
    var sec = secOf(e.target);
    if (!sec) return;
    doc.touched[sec.id] = true;
    if (!doc.busy) {
      if (!doc.typing || doc.typing.sid !== sec.id) openTyping(sec);
      clearTimeout(doc.typing.timer);
      doc.typing.timer = setTimeout(closeTyping, 900);
      var at = caretEl();
      if (at && at.closest('.section-title, h2')) renderRailSoon();
      scheduleSave();
      updateBar();
    }
  });
  function renderRailSoon() {
    clearTimeout(doc.railT);
    doc.railT = setTimeout(renderRail, 400);
  }
  area.addEventListener('paste', function (e) {
    var sec = doc.on && !doc.reading && secOf(e.target);
    if (!sec) return;
    e.preventDefault();
    var cd = e.clipboardData || window.clipboardData, files = clipboardImages(cd);
    if (files.length && !(e.target.closest && e.target.closest('figcaption'))) { addImages(files, sec, { after: anchorBlock(sec) }); return; }
    openTyping(sec);
    var text = (cd && cd.getData('text/plain')) || '';
    document.execCommand('insertText', false, text);
    var v = /\s/.test(text.trim()) ? null : videoOf(text.trim());
    if (!v) return;
    var blk = anchorBlock(sec);
    toast(D.videoPasted, [{ label: D.videoEmbed, run: function () {
      // le paragraphe qui ne contient que le lien devient la vidéo
      var alone = blk && blk.isConnected && blk.matches('p') && blk.textContent.trim() === text.trim();
      insertVideo(sec, alone ? { replace: blk } : { after: blk && blk.isConnected ? blk : null }, v);
    } }]);
  });
  area.addEventListener('mousemove', function (e) {
    if (!doc.on || doc.reading || doc.drag || doc.railDrag || doc.pressed) return;
    hoverAt(e.target);
  });
  area.addEventListener('mouseleave', function () { if (doc.on) scheduleHide(); });
  area.addEventListener('click', function (e) {
    if (!doc.on || doc.reading) return;
    var m = !doc.cropping && !(e.target.closest && e.target.closest('figcaption')) && mediaOf(e.target);
    if (m) {
      // une image se sélectionne (son lien éventuel ne s'ouvre pas) ; la vidéo sélectionnée se regarde
      if (!(m.kind === 'embed' && doc.sel && doc.sel.el === m.el)) {
        e.preventDefault();
        e.stopPropagation();          // la visionneuse de la page (a[data-memo-image-zoom]) attend le double-clic
        selectMedia(m);
      }
      return;
    }
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && secOf(a) && (e.ctrlKey || e.metaKey)) { e.preventDefault(); openLink(a); return; }
    if (e.pointerType === 'touch' || (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) hoverAt(e.target);
  });
  area.addEventListener('dblclick', function (e) {
    if (!doc.on || doc.reading || doc.cropping) return;
    var m = mediaOf(e.target);
    // une image d'origine protégée (îlot) ne se modifie pas, mais s'agrandit aussi
    var img = m ? m.img : (e.target.closest && e.target.closest('img'));
    if (img && secOf(img)) { e.preventDefault(); zoomImage(img); }
  });
  document.addEventListener('mousedown', function (e) {
    if (!doc.sel || doc.cropping) return;
    var t = e.target;
    if (t.closest && t.closest('.ppme-mbar, .ppme-msel, .ppme-menu, .ppme-toast, .ppme-lightbox')) return;
    if (doc.sel.el.contains(t)) return;
    unselectMedia();
  }, true);
  document.addEventListener('selectionchange', function () {
    if (!doc.on) return;
    clearTimeout(doc.linkT);
    doc.linkT = setTimeout(linkPopover, 150);
  });
  document.addEventListener('keydown', function (e) {
    if (!doc.on) return;
    var mod = e.ctrlKey || e.metaKey, k = (e.key || '').toLowerCase();
    if (doc.cropping && (e.key === 'Escape' || e.key === 'Enter')) { e.preventDefault(); endCrop(e.key === 'Enter'); return; }
    if (doc.sel && !doc.cropping && !(e.target.closest && e.target.closest('figcaption'))) {
      if ((e.key === 'Delete' || e.key === 'Backspace') && !mod) {
        e.preventDefault();
        var rm = doc.mbar && doc.mbar.querySelector('[data-m="remove"]');
        if (rm) rm.click();
        return;
      }
      // toute autre touche rend la main au texte : une flèche puis ⌫ n'effacent pas l'image
      unselectMedia();
      if (e.key === 'Escape') return;
    }
    if (mod && k === 's') { e.preventDefault(); save(); return; }
    if (mod && k === 'p') { e.preventDefault(); exportPdf(); return; }
    if (doc.reading) return;
    var sec = secOf(e.target);
    if (!sec) return;
    if (mod && k === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && k === 'y') { e.preventDefault(); redo(); return; }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      var cur = caretEl();
      var node = cur && (finOf(cur, sec) || blockOf(cur, sec));
      if (node) { e.preventDefault(); moveBlock(node, e.key === 'ArrowUp' ? -1 : 1); }
      return;
    }
    if (!mod && e.key.length === 1) hideTools();
  });
  window.addEventListener('resize', function () { hideTools(); closeMenu(); });
  document.addEventListener('mouseup', function () { if (!doc.drag) doc.pressed = null; });
  document.addEventListener('mousedown', function (e) {
    if (!EMBED || !doc.railOpen || !doc.rail || doc.rail.contains(e.target)) return;
    if (e.target.closest && e.target.closest('[data-cmd="plan"], .ppme-menu')) return;
    doc.railOpen = false;
    doc.rail.hidden = true;
  });
  window.addEventListener('beforeunload', function (e) {
    if (doc.on && (doc.saving || doc.cropping || payload())) { save(true); e.preventDefault(); e.returnValue = D.leave; }
  });
  document.addEventListener('visibilitychange', function () {
    if (!doc.on) return;
    if (document.hidden) save(true); else poll();
  });

  /* ── le mémo dans le poste de travail Stan : versions (onglet Historique) et PDF ── */
  var ver = { box: null, list: null, open: false };
  function kindLabel(v) {
    var k = T.kinds[v.kind] || v.kind;
    return v.kind === 'generated' ? k : k + ' ' + shortWho(v.by);
  }
  // les enregistrements d'une même séance d'édition (même personne) forment une seule ligne
  function groupVersions(list) {
    var out = [];
    list.forEach(function (v) {
      var g = out[out.length - 1];
      if (g && v.session && g.first.session === v.session && g.first.by === v.by) {
        g.count++;
        g.last = v;
        (v.sections || []).forEach(function (s) { if (g.sections.indexOf(s) < 0) g.sections.push(s); });
        if (v.note && g.notes.indexOf(v.note) < 0) g.notes.push(v.note);
        return;
      }
      out.push({ first: v, last: v, count: 1, sections: (v.sections || []).slice(), notes: v.note ? [v.note] : [] });
    });
    return out;
  }
  function renderMemoBox() {
    var box = ver.box;
    if (!box) return;
    box.innerHTML = '';
    box.appendChild(el('span', { class: 'ppme-memo-k' }, '📝 ' + T.memoK));
    var h = state.head || {};
    if (h.n) box.appendChild(el('p', { class: 'ppme-memo-now' }, h.kind === 'generated'
      ? T.published(h.n, when(h.at)) : T.current(h.n, kindLabel(h), when(h.at))));
    box.appendChild(el('p', { class: 'ppme-hint' }, T.directHint));
    box.appendChild(bar([
      btn(PG.btn, openPager, 'ppme-go'),               // 13/11 — le 2-pager d'abord, seul bouton plein
      btn(T.pdf, exportPdf),
      btn(K.btn, openDeck),
      btn((ver.open ? '▴ ' : '▾ ') + T.allVersions, function () { ver.open = !ver.open; if (ver.open) loadVersions(); else renderMemoBox(); })
    ]));
    if (ver.open && ver.list) {
      var ol = el('ol', { class: 'ppme-vlist' });
      groupVersions(ver.list).forEach(function (g, i) {
        var v = g.first, li = el('li');
        var titles = g.sections.map(sectionTitle);
        li.appendChild(el('span', { class: 'ppme-n' }, 'v' + v.n));
        li.appendChild(el('span', { class: 'ppme-what' }, kindLabel(v) + ' · ' + when(g.last.at)
          + (g.count > 1 ? ' → ' + hour(v.at) + ' · ' + T.saves(g.count) : '')
          + (titles.length ? ' · ' + titles.join(', ') : '') + (g.notes.length ? ' — ' + g.notes.join(' · ') : '')));
        if (i === 0) li.appendChild(el('span', { class: 'ppme-cur' }, T.currentTag));
        else li.appendChild(btn(T.show, function () { preview(v); }));
        ol.appendChild(li);
      });
      box.appendChild(ol);
    }
  }
  function loadVersions() {
    api('/versions').then(function (j) {
      if (!j.ok) { toast(T.error + (j.detail || j.status)); return; }
      ver.list = j.versions || [];
      renderMemoBox();
    });
  }
  function preview(v) {
    var ready = doc.on ? save() : Promise.resolve(true);
    Promise.resolve(ready).then(function () { return loadVersion(v.n, false); }).then(function (c) {
      if (!c) { if (state.role) startEditor(); return; }
      state.preview = v.n;
      var old = document.querySelector('.ppme-preview');
      if (old) old.remove();
      var top = el('div', { class: 'ppme-ui ppme-preview', role: 'status' });
      top.appendChild(el('span', {}, T.viewing(v.n, when(v.at))));
      var restore = el('button', { type: 'button', class: 'ppme-save' }, T.restore);
      var back = el('button', { type: 'button' }, T.backToLatest);
      restore.onclick = function () {
        api('/restore', 'POST', { base: state.head ? state.head.n : 0, n: v.n }).then(function (j) {
          top.remove();
          state.preview = 0;
          if (j.ok) { state.head = j; startEditor().then(function () { toast(T.restored(j.n)); loadVersions(); }); }
          else if (j.status === 409 && j.head) { startEditor(); toast(T.conflict(shortWho(j.head.by))); }
          else { startEditor(); toast(T.error + (j.detail || j.error || j.status)); }
        });
      };
      back.onclick = function () { top.remove(); state.preview = 0; startEditor(); };
      top.appendChild(restore);
      top.appendChild(back);
      document.body.appendChild(top);
    });
  }
  /* ── Stan chat : réponses et modifications proposées, validées par l'équipe ── */
  var BLOCKS = 'p, li, h3, h4, tr, blockquote, figcaption';
  var C = en ? {
    chat: '💬 Stan', tab: 'Chat', hint: 'Ask anything about this deal. Stan answers, proposes memo changes you approve, and the results of his actions land here.',
    placeholder: 'e.g. “Rewrite the verdict with what we learned on the call: the CEO wants to sell in 2027”',
    send: 'Send', thinking: 'Stan is thinking…', accept: 'Accept', decline: 'Decline', view: 'Show in memo',
    accepted: 'Accepted', declined: 'Declined', applied: function (n) { return 'Stan’s change applied — version ' + n + '.'; },
    actions: { replace: 'Rewrite', insert_after: 'Add after', 'delete': 'Remove' }, you: 'You', cost: 'cost'
  } : {
    chat: '💬 Stan', tab: 'Chat', hint: 'Demandez n’importe quoi sur ce dossier : Stan répond, propose des modifications du mémo que vous validez, et les résultats de ses actions arrivent ici.',
    placeholder: 'ex. « Réécris le verdict avec ce qu’on a appris à l’appel : le dirigeant veut céder en 2027 »',
    send: 'Envoyer', thinking: 'Stan réfléchit…', accept: 'Accepter', decline: 'Refuser', view: 'Voir dans le mémo',
    accepted: 'Acceptée', declined: 'Refusée', applied: function (n) { return 'Modification de Stan appliquée — version ' + n + '.'; },
    actions: { replace: 'Réécrire', insert_after: 'Ajouter après', 'delete': 'Retirer' }, you: 'Vous', cost: 'coût'
  };
  var chat = { list: null, input: null, loaded: false, decisions: {} };
  function sectionTitle(id) {
    if (id === 'contact') { var card = contactCard(); return card ? titleOf(card) : id; }
    var t = document.querySelector('#' + CSS.escape(id) + ' .section-title, #' + CSS.escape(id) + ' h2');
    return t ? t.textContent.trim() : id;
  }
  function blockNode(op) {
    var sec = document.getElementById(op.section);
    if (!sec) return null;
    var nodes = Array.prototype.filter.call(sec.querySelectorAll(BLOCKS), function (n) { return !n.closest('.ppme-ui'); });
    return nodes[op.index] || null;
  }
  function plain(html) { var d = document.createElement('div'); d.innerHTML = html || ''; return d.textContent.trim(); }
  function proposalCard(prop) {
    var card = el('div', { class: 'ppme-prop' });
    card.appendChild(el('strong', {}, prop.title || 'Proposition'));
    if (prop.why) card.appendChild(el('p', { class: 'ppme-why' }, prop.why));
    (prop.ops || []).forEach(function (op) {
      var row = el('div', { class: 'ppme-op' });
      row.appendChild(el('div', { class: 'ppme-op-h' }, (C.actions[op.action] || op.action) + ' · ' + sectionTitle(op.section)));
      if (op.action !== 'insert_after' && op.before) row.appendChild(el('div', { class: 'ppme-before' }, op.before));
      if (op.action !== 'delete') row.appendChild(el('div', { class: 'ppme-after' }, plain(op.html)));
      var view = el('button', { type: 'button', class: 'ppme-link' }, C.view);
      view.onclick = function () { highlight(blockNode(op)); };
      row.appendChild(view);
      card.appendChild(row);
    });
    var status = chat.decisions[prop.id];
    if (status) {
      card.appendChild(el('span', { class: 'ppme-status ' + status }, status === 'accepted' ? C.accepted : C.declined));
      return card;
    }
    var bar = el('div', { class: 'ppme-prop-actions' });
    var ok = el('button', { type: 'button', class: 'ppme-save' }, C.accept);
    var no = el('button', { type: 'button' }, C.decline);
    ok.onclick = function () {
      ok.disabled = no.disabled = true;
      // les modifications en cours d'abord : la proposition s'applique sur la dernière version
      var ready = doc.on ? save() : Promise.resolve(true);
      Promise.resolve(ready).then(function () {
        return api('/proposals/' + prop.id + '/accept', 'POST', { base: pageVersion() || (state.head && state.head.n) || 0 });
      }).then(function (j) {
        if (j.ok) {
          chat.decisions[prop.id] = 'accepted';
          state.head = j;
          (state.role ? startEditor() : loadVersion(j.n, true)).then(function () { toast(C.applied(j.n)); });
          card.replaceWith(proposalCard(prop));
          renderNba();
        } else {
          ok.disabled = no.disabled = false;
          toast(T.error + (j.detail || j.error || j.status));
        }
      });
    };
    no.onclick = function () {
      api('/proposals/' + prop.id + '/decline', 'POST', {}).then(function () {
        chat.decisions[prop.id] = 'declined';
        card.replaceWith(proposalCard(prop));
      });
    };
    bar.appendChild(ok);
    bar.appendChild(no);
    card.appendChild(bar);
    return card;
  }
  function renderMessage(m) {
    if (m.type !== 'message' || !chat.list) return;
    var mine = m.role === 'user';
    var box = el('div', { class: 'ppme-msg ' + (mine ? 'me' : 'stan') + (m.kind ? ' ppme-' + m.kind : '') });
    box.appendChild(el('div', { class: 'ppme-who' }, (mine ? (m.by === state.email ? C.you : shortWho(m.by)) : 'Stan') + ' · ' + when(m.at)
      + (!mine && m.cost ? ' · ' + C.cost + ' ' + Number(m.cost).toFixed(2) + ' $' : '')
      + (!mine && m.cost_eur ? ' · ' + C.cost + ' ' + fmtEur(m.cost_eur) + ' €' : '')));
    if (m.kind === 'deliverable') renderDeliverable(box, m);
    else if (m.kind === 'research') renderResearch(box, m, m.action && m.action.title);
    else if (m.kind === 'agent_draft') renderAgentDraft(box, m);
    else if (m.kind === 'agent_result') renderAgentResult(box, m);
    else if (m.kind === 'next_action') box.appendChild(el('div', { class: 'ppme-text' }, '🎯 ' + (m.action && m.action.mode === 'agent' ? N.didAgent : N.did)
      + ((m.action && m.action.title) || m.text || '')));
    else if (m.kind === 'agent_build' || m.kind === 'agent_run') box.appendChild(el('div', { class: 'ppme-text' }, (m.kind === 'agent_build' ? '🛠️ ' : '🧩 ') + (m.text || '')));
    else box.appendChild(el('div', { class: 'ppme-text' }, m.text || ''));
    (m.proposals || []).forEach(function (p) { box.appendChild(proposalCard(p)); });
    chat.list.appendChild(box);
    chat.list.scrollTop = chat.list.scrollHeight;
  }
  /* ── Prochaine action : la « Prochaine étape » du Parcours, choisie par Stan ─────────
   * Stan lit tout le mémo, ses versions, vos échanges et le Parcours, choisit l'action qui
   * a le plus d'impact et la rattache à l'étape du Parcours qu'elle fait avancer.
   * « Faisons-le » la réalise ; « En faire un agent » la confie à un agent codé sur mesure,
   * rangé ensuite dans la Librairie. Les résultats arrivent dans l'onglet Chat. */
  var N = en ? {
    kicker: 'Next action · Stan', loading: 'Loading…',
    ask: 'Ask Stan for the best next action',
    askWhy: 'Stan reads the whole memo, its versions, your exchanges and this journey, then picks the action with the most impact now — and does it.',
    computing: 'Stan is studying the memo, its history and this journey… (1 to 3 min)',
    whyNow: 'Why now', settles: 'What it settles', doIt: 'Let’s do it', more: 'Other options',
    asAgent: '🛠️ Make it an agent', asAgentWhy: function (eur) { return 'Stan codes an agent for this task, tries it on this deal (≈ ' + eur + ' €) and keeps it in the Library for your next deals.'; },
    other: '🔀 Another idea', otherWhy: 'See Stan’s alternative action.',
    recompute: '↻ Recompute', recomputeWhy: function (eur) { return 'Stan reconsiders the deal from scratch (≈ ' + eur + ' €).'; },
    reasoning: 'Stan’s reasoning', inMemo: 'In the memo: ', step: 'Parcours step: ',
    catchUp: 'Already done in practice, to check in the Parcours:', running: 'Stan is on it: ', runningHint: 'about 1 to 3 min — the result will appear here.',
    readyK: 'Ready', copy: 'Copy', copied: 'Copied ✓', openChat: 'Open in Chat', nextOne: '▶ Next action',
    yourTurn: 'Your turn: ', attached: function (s) { return 'Filed in the Parcours, step “' + s + '”.'; },
    defaultDraftStep: 'Review, adjust and send it; then add the reply to the Parcours.',
    validateProposals: function (n) { return n + ' memo change(s) to approve in Chat.'; }, validateAgent: 'Approve the agent in Chat to share it with every fund.',
    stale: function (n) { return 'Proposed on version ' + n + ': the memo has changed since.'; },
    types: { draft: '✉️ Ready-to-use draft', research: '🔎 Sourced research', memo: '📝 Memo update',
      agent: '🧩 Library agent', build_agent: '🛠️ Custom agent to code' },
    est: function (eur) { return '≈ ' + eur + ' €'; },
    confirm: function (eur) { return 'Estimated cost: ' + eur + ' € (above 5 €). Go ahead?'; }, confirmBtn: 'Confirm', cancel: 'Cancel',
    check: 'Check before use: ', impact: 'Impact on the decision: ', sources: 'Sources',
    signals: { 'continuer': 'Continue', 'à confirmer': 'To confirm', 'arrêter': 'Stop' }, failed: 'Stan could not finish: ',
    did: 'Let’s do it: ', didAgent: 'Make it an agent: ', alt: function (i, n) { return 'Alternative ' + i + ' of ' + n; },
    ready: function (t) { return '✅ ' + t + ': ready.'; }, open: 'Open', started: 'Stan is on it — follow it in Parcours, the result will land in Chat.'
  } : {
    kicker: 'Prochaine action · Stan', loading: 'Chargement…',
    ask: 'Demander à Stan la meilleure prochaine action',
    askWhy: 'Stan lit tout le mémo, ses versions, vos échanges et ce Parcours, puis choisit l’action qui a le plus d’impact maintenant — et la réalise.',
    computing: 'Stan étudie le mémo, son historique et ce Parcours… (1 à 3 min)',
    whyNow: 'Pourquoi maintenant', settles: 'Ce que ça tranche', doIt: 'Faisons-le', more: 'Autres options',
    asAgent: '🛠️ En faire un agent', asAgentWhy: function (eur) { return 'Stan code un agent pour cette tâche, l’essaie sur ce dossier (≈ ' + eur + ' €) et le garde dans la Librairie pour vos prochains dossiers.'; },
    other: '🔀 Autre idée', otherWhy: 'Voir l’action alternative de Stan.',
    recompute: '↻ Recalculer', recomputeWhy: function (eur) { return 'Stan reprend le dossier depuis le début (≈ ' + eur + ' €).'; },
    reasoning: 'Le raisonnement de Stan', inMemo: 'Dans le mémo : ', step: 'Étape du Parcours : ',
    catchUp: 'Déjà fait dans les faits, à cocher dans le Parcours :', running: 'Stan s’en occupe : ', runningHint: 'environ 1 à 3 min — le résultat s’affichera ici.',
    readyK: 'C’est prêt', copy: 'Copier', copied: 'Copié ✓', openChat: 'Ouvrir dans le Chat', nextOne: '▶ Action suivante',
    yourTurn: 'À vous : ', attached: function (s) { return 'Classé dans le Parcours, étape « ' + s + ' ».'; },
    defaultDraftStep: 'Relisez, adaptez puis envoyez ; ajoutez ensuite la réponse au Parcours.',
    validateProposals: function (n) { return n + ' modification(s) du mémo à valider dans le Chat.'; }, validateAgent: 'Validez l’agent dans le Chat pour le partager avec tous les fonds.',
    stale: function (n) { return 'Proposée sur la version ' + n + ' : le mémo a changé depuis.'; },
    types: { draft: '✉️ Livrable prêt à l’emploi', research: '🔎 Recherche sourcée', memo: '📝 Mise à jour du mémo',
      agent: '🧩 Agent de la Librairie', build_agent: '🛠️ Agent sur mesure à coder' },
    est: function (eur) { return '≈ ' + eur + ' €'; },
    confirm: function (eur) { return 'Coût estimé : ' + eur + ' € (au-delà de 5 €). On y va ?'; }, confirmBtn: 'Confirmer', cancel: 'Annuler',
    check: 'À vérifier avant usage : ', impact: 'Ce que cela change pour la décision : ', sources: 'Sources',
    signals: { 'continuer': 'Continuer', 'à confirmer': 'À confirmer', 'arrêter': 'Arrêter' }, failed: 'Stan n’a pas pu terminer : ',
    did: 'Faisons-le : ', didAgent: 'En faire un agent : ', alt: function (i, n) { return 'Alternative ' + i + ' sur ' + n; },
    ready: function (t) { return '✅ ' + t + ' : c’est prêt.'; }, open: 'Ouvrir', started: 'Stan s’en occupe : suivi dans le Parcours, résultat dans le Chat.'
  };
  var nba = { box: null, data: null, head: 0, index: 0, loaded: false, runs: {}, cost: 0, agentCost: 0, more: false };
  function fmtEur(x) {
    return Number(x || 0).toLocaleString(en ? 'en-GB' : 'fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function highlight(node) {
    if (!node) return;
    node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    node.classList.add('ppme-hl');
    setTimeout(function () { node.classList.remove('ppme-hl'); }, 3500);
  }
  // Les renvois « [conviction#3] », « [conviction#89-90] » d'un texte de Stan : retirés des
  // textes courts de la carte, regroupés en liens « Dans le mémo » sous le raisonnement.
  var CITE = /\[([A-Za-z0-9][\w-]*)#(\d+)(?:\s*[-–,]\s*\d+)*\]/g;
  function uncite(text) {
    return String(text || '').replace(CITE, '').replace(/\(\s*[,;]?\s*\)/g, '').replace(/\s+([,.)])/g, '$1')
      .replace(/\(\s+/g, '(').replace(/\s{2,}/g, ' ').trim();
  }
  function citedSections(text) {
    var seen = {}, out = [], m;
    CITE.lastIndex = 0;
    while ((m = CITE.exec(String(text || '')))) {
      if (!seen[m[1]] && document.getElementById(m[1])) { seen[m[1]] = 1; out.push({ section: m[1], index: parseInt(m[2], 10) }); }
    }
    return out;
  }
  // dans le chat, un renvoi reste cliquable à sa place
  function citedText(text, tag, cls) {
    var node = el(tag, cls ? { class: cls } : {});
    String(text || '').split(/(\[[A-Za-z0-9][\w-]*#\d+(?:\s*[-–,]\s*\d+)*\])/).forEach(function (part) {
      var m = /^\[([A-Za-z0-9][\w-]*)#(\d+)/.exec(part);
      if (!m || !document.getElementById(m[1])) { node.appendChild(document.createTextNode(part)); return; }
      var b = el('button', { type: 'button', class: 'ppme-cite' }, sectionTitle(m[1]));
      b.onclick = function () { highlight(blockNode({ section: m[1], index: parseInt(m[2], 10) })); };
      node.appendChild(b);
    });
    return node;
  }
  function signalClass(s) { return s === 'continuer' ? 'go' : s === 'arrêter' ? 'stop' : 'wait'; }
  function nbaActions() {
    var n = nba.data && nba.data.nba;
    return n ? [n.action].concat(n.alternatives || []) : [];
  }
  function shown(node) { return !!node && node.offsetParent !== null; }
  function bar(buttons) {
    var row = el('div', { class: 'ppme-bar' });
    buttons.forEach(function (b) { if (b) row.appendChild(b); });
    return row;
  }
  function btn(label, onclick, cls, title) {
    var b = el('button', title ? { type: 'button', class: cls || '', title: title, 'aria-label': title } : { type: 'button', class: cls || '' }, label);
    b.onclick = function () { onclick(b); };
    return b;
  }
  function labeled(label, text, cls) {
    var p = el('p', { class: cls || 'ppme-why' });
    p.appendChild(el('strong', {}, label + ' : '));
    p.appendChild(document.createTextNode(text));
    return p;
  }
  function option(label, hint, onclick) {
    var b = el('button', { type: 'button', class: 'ppme-option' });
    b.appendChild(el('strong', {}, label));
    b.appendChild(el('small', {}, hint));
    b.onclick = function () { onclick(b); };
    return b;
  }
  // l'étape du Parcours : le Parcours l'ouvre lui-même (data-do="goto")
  function stepLink(id, label, title) {
    return el('button', { type: 'button', class: 'ppme-step', 'data-do': 'goto', 'data-id': id, title: title || '' }, label + ' →');
  }
  function preview(m) {
    if (m.kind === 'deliverable') return m.text || '';
    var lines = [m.text || ''];
    (m.findings || []).slice(0, 4).forEach(function (f) { lines.push('• ' + f.text); });
    if (m.deliverable && m.deliverable.content) lines.push(m.deliverable.content);
    return lines.filter(Boolean).join('\n');
  }
  function yourTurn(m) {
    if (m.kind === 'deliverable') return m.next_step || N.defaultDraftStep;
    if (m.kind === 'memo_update') return (m.proposals || []).length ? N.validateProposals(m.proposals.length) : '';
    if (m.kind === 'agent_draft') return m.error ? '' : N.validateAgent;
    return m.decision_impact ? N.impact + m.decision_impact : '';
  }
  // le résultat de la dernière action, dans la carte : ce qui est prêt et ce qui reste à faire
  function renderDone(box, done) {
    var m = done.message || {};
    var d = el('div', { class: 'ppme-done' });
    d.appendChild(el('span', { class: 'ppme-done-k' }, '✅ ' + N.readyK));
    d.appendChild(el('strong', { class: 'ppme-act-title' }, m.title || (m.agent && m.agent.name) || done.title));
    if (m.error) d.appendChild(el('p', { class: 'ppme-stale' }, N.failed + m.error));
    var text = preview(m);
    if (text) d.appendChild(el('div', { class: 'ppme-result' }, text));
    d.appendChild(bar([
      m.kind === 'deliverable' ? btn(N.copy, function (b) {
        navigator.clipboard.writeText(m.text || '').then(function () { b.textContent = N.copied; });
      }) : null,
      btn(N.openChat, function () { openStan('chat'); })
    ]));
    var todo = yourTurn(m);
    if (todo) d.appendChild(labeled('👉 ' + N.yourTurn.replace(/\s*:\s*$/, ''), todo, 'ppme-todo'));
    if (done.attached) d.appendChild(el('p', { class: 'ppme-attached' }, '📎 ' + N.attached(done.attached)));
    box.appendChild(d);
  }
  function renderNba() {
    var box = nba.box;
    if (!box) return;
    box.innerHTML = '';
    var n = nba.data && nba.data.nba, done = nba.data && nba.data.done;
    box.classList.toggle('ppme-has-nba', !!n);          // elle prend la place de « Prochaine étape »
    var head = el('div', { class: 'ppme-nba-head' });
    head.appendChild(el('span', { class: 'ppme-kicker' }, '🎯 ' + N.kicker));
    if (n) {
      var chips = el('span', { class: 'ppme-nba-meta' });
      chips.appendChild(el('span', { class: 'ppme-chip' }, n.stage_label || n.stage));
      chips.appendChild(el('span', { class: 'ppme-chip sig-' + signalClass(n.signal), title: uncite(n.signal_reason) }, N.signals[n.signal] || n.signal));
      head.appendChild(chips);
    }
    box.appendChild(head);
    var runs = Object.keys(nba.runs).map(function (k) { return nba.runs[k]; });
    runs.forEach(function (r) {
      if (r.op === 'propose') return;
      var line = el('div', { class: 'ppme-nba-run' });
      line.appendChild(el('strong', {}, '⏳ ' + N.running + (r.title || '')));
      line.appendChild(el('small', {}, N.runningHint));
      box.appendChild(line);
    });
    if (!nba.loaded) { box.appendChild(el('p', { class: 'ppme-wait' }, N.loading)); return; }
    if (runs.some(function (r) { return r.op === 'propose'; })) { box.appendChild(el('p', { class: 'ppme-wait' }, N.computing)); return; }
    if (!n) {
      box.appendChild(el('p', { class: 'ppme-why' }, N.askWhy));
      box.appendChild(btn('▶ ' + N.ask + (nba.cost ? ' · ' + N.est(fmtEur(nba.cost)) : ''), proposeNext, 'ppme-go ppme-cta'));
      return;
    }
    var acts = nbaActions(), i = nba.index % acts.length, a = acts[i];
    var finished = !!done && done.action_id === a.id;
    if (finished) {
      renderDone(box, done);
      box.appendChild(btn(N.nextOne + (nba.cost ? ' · ' + N.est(fmtEur(nba.cost)) : ''), proposeNext, 'ppme-go ppme-cta'));
    } else if (!runs.some(function (r) { return r.action_id === a.id; })) {
      var main = el('div', { class: 'ppme-main' });
      main.appendChild(el('span', { class: 'ppme-act-type' }, (i ? N.alt(i, acts.length - 1) + ' · ' : '') + (N.types[a.type] || a.type)
        + (a.agent_name ? ' · ' + a.agent_name : '')));
      main.appendChild(el('strong', { class: 'ppme-act-title' }, a.title));
      if (a.why) main.appendChild(labeled(N.whyNow, uncite(a.why)));
      if (n.uncertainty && !i) main.appendChild(labeled(N.settles, uncite(n.uncertainty)));
      box.appendChild(main);
      box.appendChild(btn('▶ ' + N.doIt + ' · ' + N.est(fmtEur(a.est_eur)), function (b) { runAction(a, false, b, 'do'); }, 'ppme-go ppme-cta'));
    }
    var links = el('div', { class: 'ppme-links' });
    if (a.parcours_step && !finished) links.appendChild(stepLink(a.parcours_step, N.step + (a.parcours_title || a.parcours_step)));
    var more = el('button', { type: 'button', class: 'ppme-more', 'aria-expanded': String(nba.more) }, N.more + (nba.more ? ' ▴' : ' ▾'));
    more.onclick = function () { nba.more = !nba.more; renderNba(); };
    links.appendChild(more);
    box.appendChild(links);
    if (nba.more) {
      var opts = el('div', { class: 'ppme-options' });
      if (!finished && ['draft', 'research', 'memo'].indexOf(a.type) >= 0) {
        opts.appendChild(option(N.asAgent, N.asAgentWhy(fmtEur(nba.agentCost)), function (b) { runAction(a, false, b, 'agent'); }));
      }
      if (acts.length > 1) opts.appendChild(option(N.other, N.otherWhy, function () { nba.index++; nba.more = false; renderNba(); }));
      opts.appendChild(option(N.recompute, N.recomputeWhy(fmtEur(nba.cost)), function () { nba.more = false; proposeNext(); }));
      box.appendChild(opts);
    }
    if (!finished && (a.detail || n.signal_reason)) {
      var det = el('details', { class: 'ppme-detail' });
      det.appendChild(el('summary', {}, N.reasoning));
      if (n.signal_reason) det.appendChild(el('p', {}, uncite(n.signal_reason)));
      if (a.detail) det.appendChild(el('p', {}, uncite(a.detail)));
      var secs = citedSections([a.detail, a.why, n.uncertainty, n.signal_reason].join(' '));
      if (secs.length) {
        var refs = el('p', { class: 'ppme-refs' }, N.inMemo);
        secs.forEach(function (s) {
          var b = el('button', { type: 'button', class: 'ppme-cite' }, sectionTitle(s.section));
          b.onclick = function () { highlight(blockNode(s)); };
          refs.appendChild(b);
        });
        det.appendChild(refs);
      }
      box.appendChild(det);
    }
    if ((n.catch_up || []).length) {
      var cu = el('div', { class: 'ppme-catchup' });
      cu.appendChild(el('span', {}, '📋 ' + N.catchUp));
      n.catch_up.forEach(function (c) { cu.appendChild(stepLink(c.parcours_step, c.title, c.confirm)); });
      box.appendChild(cu);
    }
    var head2 = Math.max(nba.head || 0, (state.head && state.head.n) || 0);
    if (nba.data.base && head2 > nba.data.base) box.appendChild(el('p', { class: 'ppme-stale' }, N.stale(nba.data.base)));
  }
  function loadNext() {
    renderNba();
    api('/next').then(function (j) {
      nba.loaded = true;
      if (j.ok) {
        nba.data = j.cached || null;
        nba.head = j.head || 0;
        nba.cost = j.propose_eur || 0;
        nba.agentCost = j.build_eur || 0;
        (j.running || []).forEach(function (r) { track(r.run_id, r); });
      }
      renderNba();
    }).catch(function () { nba.loaded = true; renderNba(); });
  }
  function proposeNext() {
    nba.runs.pending = { op: 'propose' };
    renderNba();
    api('/next', 'POST', {}).then(function (j) {
      delete nba.runs.pending;
      if (!j.ok) { renderNba(); toast(N.failed + (j.detail || j.error || j.status)); return; }
      track(j.run_id, { op: 'propose' });
    }).catch(function (e) { delete nba.runs.pending; renderNba(); toast(N.failed + e); });
  }
  // suit une exécution de fond jusqu'à son terme (le panneau peut être fermé et rouvert)
  function track(rid, info) {
    if (!rid || nba.runs[rid]) return;
    nba.runs[rid] = info;
    renderNba();
    var tries = 0;
    (function poll() {
      setTimeout(function () {
        api('/next/runs/' + rid).then(function (s) {
          if (s.state === 'running' && ++tries < 450) { poll(); return; }
          delete nba.runs[rid];
          if (s.state === 'done' && s.next) {
            nba.data = s.next; nba.index = 0; nba.more = false; nba.head = Math.max(nba.head, s.next.base || 0);
          } else if (s.state === 'done') {
            if (s.message && chat.loaded) renderMessage(s.message);
            if (info.action_id && nba.data) {
              nba.data.done = { action_id: info.action_id, title: info.title || '', attached: s.attached || '', message: s.message || {} };
            }
            if (s.attached && window.StanJourney && window.StanJourney.reload) window.StanJourney.reload();
            // la carte du Parcours ou le Chat le montrent déjà : sinon, on prévient
            if (!shown(nba.box) && !(chat.loaded && shown(chat.list))) {
              toast(N.ready(info.title || ''), [{ label: N.open, run: function () { openStan(info.action_id ? 'roadmap' : 'chat'); } }]);
            }
            if (s.op === 'build' || s.op === 'agent') { lib.data = null; if (lib.box && !lib.box.hidden) loadLibrary(); }
          } else {
            toast(N.failed + (s.error || s.detail || s.status));
          }
          renderNba();
        }).catch(function () { if (++tries < 450) poll(); });
      }, tries < 20 ? 3000 : 8000);
    })();
  }
  function confirmIn(container, eur, onYes) {
    if (!container || container.querySelector('.ppme-confirm')) return;
    var box = el('div', { class: 'ppme-confirm', role: 'alertdialog' });
    box.appendChild(el('p', {}, N.confirm(fmtEur(eur))));
    box.appendChild(bar([btn(N.confirmBtn, function () { box.remove(); onYes(); }, 'ppme-go'),
                         btn(N.cancel, function () { box.remove(); })]));
    container.appendChild(box);
  }
  // « Faisons-le » (mode do) ou « En faire un agent » (mode agent) sur une action proposée
  function runAction(a, confirmed, button, mode) {
    if (button) button.disabled = true;
    api('/next/run', 'POST', { action_id: a.id, confirm: !!confirmed, mode: mode }).then(function (j) {
      if (button) button.disabled = false;
      if (j.needs_confirm) { confirmIn(nba.box, j.est_eur, function () { runAction(a, true, null, mode); }); return; }
      if (!j.ok) { toast(N.failed + (j.detail || j.error || j.status)); return; }
      if (chat.loaded) (j.messages || []).forEach(renderMessage);
      nba.more = false;
      if (nba.data) nba.data.done = null;
      track(j.run_id, { op: mode === 'agent' ? 'build' : a.type, title: a.title, action_id: a.id });
    }).catch(function (e) { if (button) button.disabled = false; toast(N.failed + e); });
  }
  function safeUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }
  function renderDeliverable(box, m) {
    box.appendChild(el('strong', {}, m.title || ''));
    box.appendChild(el('div', { class: 'ppme-text ppme-doc' }, m.text || ''));
    var copy = el('button', { type: 'button', class: 'ppme-link' }, N.copy);
    copy.onclick = function () {
      navigator.clipboard.writeText(m.text || '').then(function () { copy.textContent = N.copied; });
    };
    box.appendChild(copy);
    if (m.notes) box.appendChild(el('p', { class: 'ppme-why' }, N.check + m.notes));
    if (m.next_step) box.appendChild(el('p', { class: 'ppme-why' }, '👉 ' + N.yourTurn + m.next_step));
  }
  function renderResearch(box, m, title) {
    var byN = {};
    (m.sources || []).forEach(function (s) { byN[s.n] = s; });
    if (title) box.appendChild(el('strong', {}, title));
    box.appendChild(el('div', { class: 'ppme-text' }, m.text || ''));
    var ul = el('ul', { class: 'ppme-findings' });
    (m.findings || []).forEach(function (f) {
      var li = el('li', {}, f.text);
      (f.sources || []).forEach(function (n) {
        var s = byN[n];
        if (!s || !safeUrl(s.url)) return;
        li.appendChild(document.createTextNode(' '));
        li.appendChild(el('a', { href: safeUrl(s.url), target: '_blank', rel: 'noopener noreferrer', class: 'ppme-src', title: s.title || s.url }, '[' + n + ']'));
      });
      ul.appendChild(li);
    });
    if ((m.findings || []).length) box.appendChild(ul);
    if (m.decision_impact) box.appendChild(el('p', { class: 'ppme-impact' }, N.impact + m.decision_impact));
    if ((m.sources || []).length) {
      var det = el('details', { class: 'ppme-sources' });
      det.appendChild(el('summary', {}, N.sources + ' (' + m.sources.length + ')'));
      var ol = el('ol', {});
      m.sources.forEach(function (s) {
        var li = el('li', {});
        if (safeUrl(s.url)) li.appendChild(el('a', { href: safeUrl(s.url), target: '_blank', rel: 'noopener noreferrer' }, s.title || s.url));
        ol.appendChild(li);
      });
      det.appendChild(ol);
      box.appendChild(det);
    }
  }
  /* ── Librairie : les agents que Stan a codés pour des prochaines actions ───────────
   * On ne les crée pas ici : ils naissent d'une prochaine action (« En faire un agent »,
   * ou un agent sur mesure proposé par Stan). Ici, on les relance, on les améliore ; leur
   * créateur les valide pour les partager avec tous les fonds. */
  var L = en ? {
    tab: 'Library', loading: 'Loading…',
    intro: 'The agents Stan coded for your next actions. Run them on this deal or improve them; once approved by their creator, they serve every fund. Each runs isolated, with no access to anything but the current deal.',
    empty: 'No agent yet. In Parcours, choose “🛠️ Make it an agent” on a next action: Stan codes it, tries it on this deal, and it lands here.',
    run: 'Run on this deal', code: 'View code', hideCode: 'Hide code',
    validate: 'Approve and share', improve: 'Improve', discard: 'Discard', retire: 'Remove from library',
    feedbackPh: 'What should be improved…', send: 'Send to Stan',
    shared: 'Shared with all funds', draft: 'Draft — visible to your fund', mine: 'created by you',
    uses: function (n) { return n + (n === 1 ? ' run' : ' runs'); }, pendingV: function (v) { return 'Version ' + v + ' awaiting approval'; },
    testOk: 'Trial on this deal succeeded', testKo: 'The trial failed: ',
    built: function (name, v) { return '🛠️ Agent coded: ' + name + ' (v' + v + ')'; },
    states: { shared: 'Shared with all funds', discarded: 'Discarded' },
    sharedToast: 'Agent shared with every fund.', discardedToast: 'Done.'
  } : {
    tab: 'Librairie', loading: 'Chargement…',
    intro: 'Les agents que Stan a codés pour vos prochaines actions. Relancez-les sur ce dossier ou améliorez-les ; validés par leur créateur, ils servent à tous les fonds. Chacun tourne isolé, sans accès à rien d’autre que le dossier en cours.',
    empty: 'Aucun agent pour l’instant. Dans le Parcours, choisissez « 🛠️ En faire un agent » sur une prochaine action : Stan le code, l’essaie sur ce dossier, et il arrive ici.',
    run: 'Lancer sur ce dossier', code: 'Voir le code', hideCode: 'Masquer le code',
    validate: 'Valider et partager', improve: 'Améliorer', discard: 'Abandonner', retire: 'Retirer de la librairie',
    feedbackPh: 'Ce qu’il faut améliorer…', send: 'Envoyer à Stan',
    shared: 'Partagé avec tous les fonds', draft: 'Brouillon — visible par votre fonds', mine: 'créé par vous',
    uses: function (n) { return n + (n > 1 ? ' utilisations' : ' utilisation'); }, pendingV: function (v) { return 'Version ' + v + ' à valider'; },
    testOk: 'Essai réussi sur ce dossier', testKo: 'L’essai a échoué : ',
    built: function (name, v) { return '🛠️ Agent codé : ' + name + ' (v' + v + ')'; },
    states: { shared: 'Partagé avec tous les fonds', discarded: 'Abandonné' },
    sharedToast: 'Agent partagé avec tous les fonds.', discardedToast: 'C’est fait.'
  };
  var lib = { box: null, data: null, state: {} };
  function loadLibrary() {
    if (!lib.box) return;
    if (!lib.data) { lib.box.innerHTML = ''; lib.box.appendChild(el('p', { class: 'ppme-wait' }, L.loading)); }
    api('/library').then(function (j) {
      if (!j.ok) { toast(N.failed + (j.detail || j.error || j.status)); return; }
      lib.data = j;
      renderLibrary();
    }).catch(function () {});
  }
  function renderLibrary() {
    var box = lib.box;
    if (!box || !lib.data) return;
    box.innerHTML = '';
    box.appendChild(el('p', { class: 'ppme-hint' }, L.intro));
    var agents = lib.data.agents || [];
    if (!agents.length) box.appendChild(el('p', { class: 'ppme-empty' }, L.empty));
    agents.forEach(function (a) { box.appendChild(agentCard(a)); });
  }
  function agentCard(a) {
    var card = el('div', { class: 'ppme-agent' });
    card.appendChild(el('strong', {}, a.name));
    if (a.description) card.appendChild(el('p', { class: 'ppme-why' }, a.description));
    var meta = [a.status === 'shared' ? L.shared : L.draft, 'v' + a.version, L.uses(a.uses), '≈ ' + fmtEur(a.est_eur) + ' €'];
    if (a.mine) meta.push(L.mine);
    card.appendChild(el('p', { class: 'ppme-est' }, meta.join(' · ')));
    if (a.mine && a.test && !a.test.ok && a.status === 'draft') card.appendChild(el('p', { class: 'ppme-stale' }, L.testKo + (a.test.error || '')));
    if (a.pending) {
      card.appendChild(el('p', { class: 'ppme-stale' }, L.pendingV(a.pending.version)
        + (a.pending.test && !a.pending.test.ok ? ' — ' + L.testKo + (a.pending.test.error || '') : '')));
    }
    var testOk = a.pending ? a.pending.test && a.pending.test.ok : a.status === 'draft' && a.test && a.test.ok;
    card.appendChild(bar([
      a.status === 'shared' || (a.test && a.test.ok) ? btn(L.run, function (b) { runAgent(a, false, b, card); }, 'ppme-go') : null,
      btn(L.code, function (b) { toggleCode(a, card, b); }),
      a.mine && testOk ? btn(L.validate, function (b) { agentDecision(a.id, 'validate', b); }) : null,
      btn(L.improve, function () { improveForm(a.id, card); }),
      a.mine ? btn(a.pending || a.status === 'draft' ? L.discard : L.retire, function (b) { agentDecision(a.id, 'discard', b); }) : null
    ]));
    return card;
  }
  function toggleCode(a, card, button) {
    var open = card.querySelector('.ppme-code');
    if (open) { open.remove(); button.textContent = L.code; return; }
    api('/agents/' + a.id).then(function (j) {
      if (!j.ok) { toast(N.failed + (j.detail || j.status)); return; }
      card.appendChild(el('pre', { class: 'ppme-code' }, j.pending_code || j.code || ''));
      button.textContent = L.hideCode;
    });
  }
  function improveForm(aid, container) {
    if (container.querySelector('.ppme-improve')) return;
    var form = el('div', { class: 'ppme-improve' });
    var text = el('textarea', { rows: '3', placeholder: L.feedbackPh, 'aria-label': L.improve });
    form.appendChild(text);
    form.appendChild(bar([btn(L.send, function (b) {
      if (text.value.trim().length < 5) { text.focus(); return; }
      b.disabled = true;
      buildAgent({ agent_id: aid, feedback: text.value.trim() }, function (ok) { b.disabled = false; if (ok) form.remove(); });
    }, 'ppme-go')]));
    container.appendChild(form);
    text.focus();
  }
  function launched(j, info) {
    if (chat.loaded) (j.messages || []).forEach(renderMessage);
    track(j.run_id, info);
    toast(N.started);
  }
  function buildAgent(body, done) {
    api('/agents/build', 'POST', body).then(function (j) {
      done(!!j.ok);
      if (!j.ok) { toast(N.failed + (j.detail || j.error || j.status)); return; }
      launched(j, { op: 'build', title: (j.messages && j.messages[0] && j.messages[0].text) || L.improve });
    }).catch(function (e) { done(false); toast(N.failed + e); });
  }
  function runAgent(a, confirmed, button, container) {
    if (button) button.disabled = true;
    api('/agents/' + a.id + '/run', 'POST', { confirm: !!confirmed }).then(function (j) {
      if (button) button.disabled = false;
      if (j.needs_confirm) { confirmIn(container, j.est_eur, function () { runAgent(a, true, null, container); }); return; }
      if (!j.ok) { toast(N.failed + (j.detail || j.error || j.status)); return; }
      launched(j, { op: 'agent', title: a.name });
    }).catch(function (e) { if (button) button.disabled = false; toast(N.failed + e); });
  }
  function agentDecision(aid, what, button) {
    if (button) button.disabled = true;
    api('/agents/' + aid + '/' + what, 'POST', {}).then(function (j) {
      if (button) button.disabled = false;
      if (!j.ok) { toast(N.failed + (j.detail || j.error || j.status)); return; }
      lib.state[aid] = what === 'validate' ? 'shared' : 'discarded';
      toast(what === 'validate' ? L.sharedToast : L.discardedToast);
      Array.prototype.forEach.call(document.querySelectorAll('.ppme-agent-acts[data-aid="' + aid + '"]'), function (n) {
        n.replaceWith(el('span', { class: 'ppme-status accepted' }, L.states[lib.state[aid]]));
      });
      lib.data = null;
      loadLibrary();
    }).catch(function (e) { if (button) button.disabled = false; toast(N.failed + e); });
  }
  function renderAgentDraft(box, m) {
    var a = m.agent || {};
    box.appendChild(el('strong', {}, L.built(a.name || '', a.version || 1)));
    if (a.description) box.appendChild(el('p', { class: 'ppme-why' }, a.description));
    if (m.error) box.appendChild(el('p', { class: 'ppme-stale' }, L.testKo + m.error));
    else {
      box.appendChild(el('p', { class: 'ppme-op-h' }, L.testOk));
      renderResearch(box, m, '');
      if (m.deliverable) renderDeliverable(box, { title: m.deliverable.title, text: m.deliverable.content });
    }
    if (lib.state[a.id]) { box.appendChild(el('span', { class: 'ppme-status accepted' }, L.states[lib.state[a.id]])); return; }
    var mine = a.by === state.email;
    var acts = bar([
      mine && a.ok ? btn(L.validate, function (b) { agentDecision(a.id, 'validate', b); }, 'ppme-go') : null,
      btn(L.improve, function () { improveForm(a.id, box); }),
      mine ? btn(L.discard, function (b) { agentDecision(a.id, 'discard', b); }) : null
    ]);
    acts.classList.add('ppme-agent-acts');
    acts.setAttribute('data-aid', a.id || '');
    box.appendChild(acts);
  }
  function renderAgentResult(box, m) {
    var a = m.agent || {};
    box.appendChild(el('strong', {}, '🧩 ' + (a.name || '')));
    if (m.error) { box.appendChild(el('p', { class: 'ppme-stale' }, N.failed + m.error)); return; }
    renderResearch(box, m, '');
    if (m.deliverable) renderDeliverable(box, { title: m.deliverable.title, text: m.deliverable.content });
  }
  /* ── Le poste de travail Stan (proplace-chat-memo.js) : Chat et Librairie en onglets à
   * côté du Parcours et de l'Historique ; la prochaine action dans la carte du Parcours. ── */
  function stan() {
    var SJ = window.StanJourney;
    return SJ && SJ.addView && SJ.addSlot && document.getElementById('stan-sidebar') ? SJ : null;
  }
  function whenStan(fn) {
    if (stan()) { fn(); return; }
    window.addEventListener('stan:ready', function () { if (stan()) fn(); }, { once: true });
  }
  function mountStan() {
    var SJ = stan();
    if (!SJ || chat.list) return;
    var box = SJ.addView('chat', C.tab, showChat);
    lib.box = SJ.addView('library', L.tab, loadLibrary);
    if (!box || !lib.box) return;
    lib.box.classList.add('ppme-lib');
    box.classList.add('ppme-chatview');
    box.appendChild(el('p', { class: 'ppme-hint' }, C.hint));
    chat.list = el('div', { class: 'ppme-msgs' });
    box.appendChild(chat.list);
    var form = el('form', { class: 'ppme-form' });
    var input = el('textarea', { rows: '3', placeholder: C.placeholder, 'aria-label': C.placeholder });
    var send = el('button', { type: 'submit', class: 'ppme-save' }, C.send);
    form.appendChild(input);
    form.appendChild(send);
    form.onsubmit = function (e) {
      e.preventDefault();
      var message = input.value.trim();
      if (!message || send.disabled) return;
      send.disabled = true;
      renderMessage({ type: 'message', role: 'user', by: state.email, at: new Date().toISOString(), text: message });
      input.value = '';
      var wait = el('div', { class: 'ppme-msg stan ppme-wait' }, C.thinking);
      chat.list.appendChild(wait);
      chat.list.scrollTop = chat.list.scrollHeight;
      api('/chat', 'POST', { message: message }).then(function (j) {
        wait.remove();
        send.disabled = false;
        if (!j.ok) { toast(T.error + (j.detail || j.error || j.status)); return; }
        (j.messages || []).slice(1).forEach(renderMessage);
      }).catch(function (err) { wait.remove(); send.disabled = false; toast(T.error + err); });
    };
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit(); });
    box.appendChild(form);
    chat.input = input;
    nba.box = el('section', { class: 'ppme-nba', 'aria-label': N.kicker });
    SJ.addSlot('next', nba.box);
    loadNext();
    // le mémo (version actuelle, toutes les versions) en tête de l'onglet Historique ;
    // le dossier comité en PDF dans l'en-tête du poste de travail
    ver.box = el('section', { class: 'ppme-memo', 'aria-label': T.memoK });
    SJ.addSlot('memo', ver.box);
    renderMemoBox();
    if (SJ.addHeaderButton) {
      SJ.addHeaderButton('pdf', P.btn, P.title, exportPdf);
      SJ.addHeaderButton('pager', PG.btn, PG.hint, openPager);     // 13/11 — posé après, donc affiché avant le PDF
    }
  }
  function showChat() {
    if (!chat.loaded) {
      chat.loaded = true;
      api('/chat').then(function (j) {
        if (!j.ok) { chat.loaded = false; return; }
        chat.list.innerHTML = '';
        (j.messages || []).forEach(function (m) {
          if (m.type === 'decision') chat.decisions[m.pid] = m.decision;
          if (m.type === 'agent_decision') lib.state[m.aid] = m.decision;
        });
        (j.messages || []).forEach(renderMessage);
      }).catch(function () { chat.loaded = false; });
    }
    chat.list.scrollTop = chat.list.scrollHeight;
    if (chat.input) chat.input.focus();
  }
  function openStan(view) {
    var SJ = stan();
    if (!SJ) return;
    mountStan();
    SJ.open(chat.list ? view : 'roadmap');
  }

  /* ── Dossier comité : la version ACTUELLE du mémo, en PDF A4 (10/10) ───────────────
   * La page affiche la dernière version de l'équipe ; l'impression pose une page de garde
   * (avec le sommaire), garde les sections cochées dans le contenu du dossier, dans leur
   * ordre, ouvre les parties repliées et met la fiche contact en dernier. */
  var P = en ? {
    btn: '📄 PDF', title: 'Committee pack: the current version of the memo, as an A4 PDF', kicker: 'INVESTMENT COMMITTEE PACK',
    version: function (n, who, at) { return 'Version ' + n + ' — edited by ' + who + (at ? ', ' + at : ''); },
    published: function (at) { return 'Memo published' + (at ? ' — ' + at : ''); },
    toc: 'Contents', file: function (name, n) { return 'Committee pack — ' + name + (n ? ' — v' + n : ''); }
  } : {
    btn: '📄 PDF', title: 'Dossier comité : la version actuelle du mémo, en PDF A4', kicker: 'DOSSIER COMITÉ',
    version: function (n, who, at) { return 'Version ' + n + ' — modifiée par ' + who + (at ? ', le ' + at : ''); },
    published: function (at) { return 'Mémo publié' + (at ? ' — ' + at : ''); },
    toc: 'Sommaire', file: function (name, n) { return 'Dossier comité — ' + name + (n ? ' — v' + n : ''); }
  };
  function imagesReady(root, ms) {
    var waiting = Array.prototype.filter.call(root.querySelectorAll('img'), function (i) { return !i.complete; });
    var loads = waiting.map(function (i) {
      return new Promise(function (ok) { i.addEventListener('load', ok, { once: true }); i.addEventListener('error', ok, { once: true }); });
    });
    return Promise.race([Promise.all(loads), new Promise(function (ok) { setTimeout(ok, ms); })]);
  }
  // A standalone editorial must not export blank slides or fallback fonts.
  // Keep the existing memo export path unchanged.
  function editorialPrintReady(root, ms) {
    var cleanups = [];
    var images = Array.prototype.map.call(root.querySelectorAll('img'), function (image) {
      return new Promise(function (ok, fail) {
        function cleanup() { image.removeEventListener('load', loaded); image.removeEventListener('error', broken); }
        function broken() { cleanup(); fail(new Error('image')); }
        function loaded() {
          cleanup();
          if (!image.naturalWidth) { broken(); return; }
          try { Promise.resolve(image.decode ? image.decode() : null).then(ok, broken); } catch (_) { broken(); }
        }
        cleanups.push(cleanup);
        if (image.complete) loaded();
        else { image.addEventListener('load', loaded, { once: true }); image.addEventListener('error', broken, { once: true }); }
      });
    });
    if (document.fonts && document.fonts.ready) images.push(document.fonts.ready.then(function () {
      if (!document.fonts.load) return;
      return Promise.all([400, 500, 600, 700].map(function (weight) {
        return document.fonts.load(weight + ' 16px "Instrument Sans"').then(function (faces) {
          if (!faces.length || faces.some(function (face) { return face.status !== 'loaded'; })) throw new Error('font');
        });
      }));
    }));
    return new Promise(function (ok, fail) {
      var timeout = setTimeout(function () { cleanups.forEach(function (f) { f(); }); fail(new Error('timeout')); }, ms);
      Promise.all(images).then(function () { clearTimeout(timeout); ok(); }, function (error) {
        clearTimeout(timeout); cleanups.forEach(function (f) { f(); }); fail(error);
      });
    });
  }
  // ce qui ne part pas dans le PDF : décoché dans le dossier (ou, hors édition, marqué dans la page)
  function printOff(id) {
    if (doc.on) return !inPdf(id);
    var n = id === 'fiche-contact' ? document.getElementById(id) : byId(id);
    var flag = n && n.getAttribute('data-pp-print');
    return flag ? flag === 'off' : DEFAULT_OFF.indexOf(id) >= 0;
  }
  // The editorial iframe remains transport-free. The trusted parent downloads
  // a deterministic A4 or the two already prepared PDFs; no memo API is used.
  var editorialExportJob = null;
  function editorialExport(kind) {
    if (!editorial || !editorial.exportBridge || editorialExportJob) return;
    var lang = en ? 'en' : 'fr';
    var origin = String(editorial.parentOrigin || '');
    if (!/^https?:\/\//.test(origin)) {
      toast(en ? 'The export connection is unavailable. Please retry.' : 'La connexion d’export est indisponible. Réessayez.');
      return;
    }
    closeMenu(); hideTools(); unselectMedia();
    var requestId = window.crypto && window.crypto.randomUUID ? window.crypto.randomUUID()
      : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
    var request = { type: 'proplace:editorial:export', requestId: requestId,
      day: editorial.day, lang: lang, kind: kind };
    if (kind === 'a4') {
      var kept = sections().filter(function (sec) { return !printOff(sec.id); });
      var hidden = sections().filter(function (sec) { return printOff(sec.id); }).map(function (sec) { return sec.id; });
      var copy = area.cloneNode(true);
      Array.prototype.forEach.call(copy.querySelectorAll('[id]'), function (node) {
        if (hidden.indexOf(node.id) >= 0) node.remove();
      });
      Array.prototype.forEach.call(copy.querySelectorAll('script,style,iframe,form,input,button,select,textarea,'
        + '.ppme-editorial-tools,.ppme-dbar,.ppme-rail,.ppme-menu,.ppme-toast,.ppme-print-cover,.ppme-tools,'
        + '.editorial-newsletter-footer,.editorial-market-newsletter'), function (node) { node.remove(); });
      Array.prototype.forEach.call(copy.querySelectorAll('details'), function (node) { node.open = true; });
      var size = document.querySelector('.ppme-image-width');
      request.html = copy.outerHTML;
      request.title = String(editorial.title || memoName() || '');
      request.subtitle = String(editorial.subtitle || '');
      request.imageWidth = Math.max(25, Math.min(50, Number(size && size.value) || Number(editorial.imageWidth) || 25));
      request.sectionIds = kept.map(function (sec) { return sec.id; });
    } else request.market = 'both';
    var buttons = kind === 'a4' ? pdfButtons() : Array.prototype.slice.call(document.querySelectorAll('[data-cmd="deck"]'));
    var labels = buttons.map(function (button) { return button.textContent; });
    buttons.forEach(function (button) { button.disabled = true; button.setAttribute('aria-busy', 'true'); });
    var making = kind === 'a4' ? (en ? 'Formatting the editorial PDF…' : 'Mise en forme de l’édito en PDF…')
      : (en ? 'Preparing both decks…' : 'Préparation des deux decks…');
    var note = progress(making), timeout = 0;
    editorialExportJob = requestId;
    function restore() {
      clearTimeout(timeout); window.removeEventListener('message', receive);
      buttons.forEach(function (button, index) {
        button.disabled = false; button.removeAttribute('aria-busy');
        if (button.hasAttribute('data-l0')) applyLabel(button); else button.textContent = labels[index];
      });
      editorialExportJob = null;
    }
    function failed(message) {
      restore(); note.done(message || (en ? 'The export failed. Please retry.' : 'L’export a échoué. Réessayez.'),
        [{ label: en ? 'Retry' : 'Réessayer', run: function () { editorialExport(kind); } }]);
    }
    function receive(event) {
      var data = event.data || {};
      if (event.source !== window.parent || event.origin !== origin || data.type !== 'proplace:editorial:export-result'
          || data.requestId !== requestId || data.day !== editorial.day || data.lang !== lang) return;
      if (!data.ok) { failed(typeof data.error === 'string' ? data.error.slice(0, 300) : ''); return; }
      var bytes;
      try {
        if (Object.prototype.toString.call(data.data) !== '[object ArrayBuffer]') throw new Error('binary');
        bytes = new Uint8Array(data.data);
        var pdf = kind === 'a4';
        if (bytes.length < (pdf ? 800 : 22) || bytes.length > 50 * 1024 * 1024
            || data.mime !== (pdf ? 'application/pdf' : 'application/zip')
            || (pdf ? String.fromCharCode.apply(null, bytes.slice(0, 5)) !== '%PDF-'
                    : bytes[0] !== 80 || bytes[1] !== 75 || bytes[2] !== 3 || bytes[3] !== 4)) throw new Error('file');
        var extension = pdf ? '.pdf' : '.zip';
        var filename = String(data.filename || ('Proplace - ' + editorial.day + ' - ' + lang))
          .replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').trim();
        if (filename.slice(-extension.length).toLowerCase() !== extension) filename += extension;
        var url = URL.createObjectURL(new Blob([bytes], { type: data.mime }));
        var link = el('a', { href: url, download: filename }); link.style.display = 'none';
        document.body.appendChild(link); link.click(); link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 600000);
        restore();
        note.done(pdf ? (en ? 'Editorial PDF downloaded.' : 'Édito téléchargé en PDF.')
          : (en ? 'Both decks downloaded.' : 'Les deux decks ont été téléchargés.'));
      } catch (_) { failed(en ? 'The downloaded file is invalid. Please retry.' : 'Le fichier téléchargé est invalide. Réessayez.'); }
    }
    window.addEventListener('message', receive);
    timeout = setTimeout(function () { failed(en ? 'The export timed out. Please retry.' : 'L’export a pris trop de temps. Réessayez.'); }, 60000);
    try { window.parent.postMessage(request, origin); } catch (_) { failed(''); }
  }
  function printPack() {
    if (READER && readerPrinting) return;
    if (READER) readerPrinting = true;
    var pdfButton = editorial && document.querySelector('[data-cmd="pdf"]');
    if (pdfButton) pdfButton.disabled = true;
    hideTools();
    closeMenu();
    unselectMedia();
    var named = document.querySelector('.sidebar-company-name');
    var name = String(state.company || ctx.name || ctx.company_name || (named && named.textContent) || '').trim();
    var head = state.head || {};
    var kept = sections().filter(function (sec) { return !printOff(sec.id); });
    var cover = el('section', { class: 'ppme-print-cover' });
    // 16/10 — marque blanche (fonds Entreprise) : l'impression de secours sans Proplace
    cover.appendChild(el('span', { class: 'ppme-print-k' }, (head.white_label && !editorial ? '' : 'PROPLACE · ') + (editorial ? (en ? 'EDITORIAL' : 'ÉDITO') : P.kicker) + (state.fund ? ' · ' + state.fund : '')));
    cover.appendChild(el('h1', {}, name));
    if (head.n) cover.appendChild(el('p', {}, head.kind === 'generated' ? P.published(when(head.at)) : P.version(head.n, shortWho(head.by), when(head.at))));
    if (kept.length) {
      cover.appendChild(el('h2', {}, P.toc));
      var toc = el('ol', { class: 'ppme-print-toc' });
      kept.forEach(function (sec) { toc.appendChild(el('li', {}, titleOf(sec))); });
      cover.appendChild(toc);
    }
    area.insertBefore(cover, area.firstChild);
    var hidden = sections().filter(function (sec) { return printOff(sec.id); });
    // comme le dossier comité du cockpit : l'analyse d'abord, la fiche contact en dernier
    var contact = contactCard();
    var place = contact && { parent: contact.parentNode, next: contact.nextSibling };
    if (contact) {
      if (printOff('fiche-contact')) hidden.push(contact);
      area.appendChild(contact);
    }
    hidden.forEach(function (n) { n.classList.add('ppme-print-off'); });
    var closed = Array.prototype.filter.call(area.querySelectorAll('details'), function (d) { return !d.open; });
    closed.forEach(function (d) { d.open = true; });
    Array.prototype.forEach.call(area.querySelectorAll('img[loading="lazy"]'), function (i) { i.loading = 'eager'; });
    var title = document.title;
    document.title = editorial ? (en ? 'Editorial - ' : 'Édito - ') + name + (editorial.day ? ' - ' + editorial.day : '') : P.file(name, head.n);
    function restore() {
      if (READER) readerPrinting = false;
      if (pdfButton) pdfButton.disabled = false;
      cover.remove();
      hidden.forEach(function (n) { n.classList.remove('ppme-print-off'); });
      if (place) place.parent.insertBefore(contact, place.next && place.next.parentNode === place.parent ? place.next : null);
      closed.forEach(function (d) { d.open = false; });
      document.title = title;
      window.removeEventListener('afterprint', restore);
    }
    window.addEventListener('afterprint', restore);
    if (editorial) {
      editorialPrintReady(area, 15000).then(function () {
        try { window.print(); } catch (_) { restore(); toast(en ? 'Printing is unavailable in this browser.' : 'L’impression est indisponible dans ce navigateur.'); }
      }).catch(function (error) {
        restore();
        toast(error && error.message === 'image'
          ? (en ? 'An editorial image is unavailable. Retry after it has loaded.' : 'Une image de l’édito est indisponible. Réessayez après son chargement.')
          : error && error.message === 'font'
          ? (en ? 'The editorial font is unavailable. Please retry after it has loaded.' : 'La police de l’édito est indisponible. Réessayez après son chargement.')
          : (en ? 'Editorial images or fonts are still loading. Please retry.' : 'Les images ou polices de l’édito sont encore en cours de chargement. Réessayez.'));
      });
    } else imagesReady(area, 8000).then(function () { window.print(); });
  }

  // 18/10 (Antoine) — « VOTRE GESTE » : sous la carte du verdict, pour le CEO du fonds seulement (titulaire
  // ou membre connecté ; jamais en lecture publique, jamais pour un opérateur Proplace), le geste qui
  // étalonne Stan. Rien ne s'écrit d'ici et aucune clé n'est dans la page : le lien mène au cockpit, où
  // le geste s'enregistre. Bloc d'interface (ppme-ui) : jamais sauvegardé, jamais imprimé.
  function mountGesture() {
    var old = document.querySelector('.ppme-gesture');
    if (old) old.remove();
    if (READER || GUEST || !(state.role === 'owner' || state.role === 'member')) return;
    var card = document.querySelector('[data-ct-card]');
    var vb = document.querySelector('[data-ct-verdict]');
    var m = vb && /\b(CALL|CONSIDER|MONITOR|PASS)\b/.exec(vb.textContent || '');
    if (!card || !m) return;
    var G = en ? {
      title: 'Your move', call: 'YES or NO in your cockpit, then one line on why.',
      other: '👍 if you agree with this verdict, 👎 if not, in your cockpit — and one line if Stan got it wrong.',
      why: 'Every Monday, Stan rereads your decisions and corrects his criteria: that is how he learns to judge like you. After a YES, keep the deal stage up to date (meeting, LOI, closing).',
      open: 'Open in my cockpit →'
    } : {
      title: 'Votre geste', call: 'OUI ou NON dans votre cockpit, puis une ligne pour dire pourquoi.',
      other: '👍 si vous êtes d’accord avec ce verdict, 👎 sinon, dans votre cockpit — et une ligne si Stan s’est trompé.',
      why: 'Chaque lundi, Stan relit vos décisions et corrige ses critères : c’est ainsi qu’il apprend à juger comme vous. Après un OUI, tenez l’étape du deal à jour (rendez-vous, LOI, closing).',
      open: 'Ouvrir dans mon cockpit →'
    };
    var href = cockpitHref();
    var box = el('aside', { class: 'ppme-ui ppme-gesture', contenteditable: 'false', 'aria-label': G.title });
    box.style.cssText = 'margin:16px 0;padding:16px 18px;border:1px solid #C9DDD0;border-left:3px solid #177A55;border-radius:10px;background:#F1F6F2;color:#0B3B2C;font:14px/1.55 system-ui,sans-serif';
    box.appendChild(el('strong', {}, G.title));
    box.appendChild(el('p', { style: 'margin:6px 0 0' }, m[1] === 'CALL' ? G.call : G.other));
    box.appendChild(el('p', { style: 'margin:6px 0 0;color:#4F6357' }, G.why));
    if (href) box.appendChild(el('a', { href: href, target: '_blank', rel: 'noopener',
      style: 'display:inline-block;margin-top:8px;color:#12684A;font-weight:700;text-decoration:underline' }, G.open));
    card.insertAdjacentElement('afterend', box);
  }
  // 25/12 — le deal flow du fonds, sur la société du mémo. La page est la même pour tous ses lecteurs : c'est
  // l'accès qui décide. L'équipe d'un fonds abonné (state.open, dit par /access) va à /open/, la vue complète,
  // comme depuis ses mails ; sans cette réponse, l'aperçu, comme avant.
  function cockpitHref() {
    var slug = String(state.fund || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
    var name = String(state.company || '').trim();
    return slug ? 'https://proplace.co/cibles/' + slug + '/' + (state.open ? 'open/' : '') + (name ? '?sel=' + encodeURIComponent(name) : '') : '';
  }
  // « Approfondir ce dossier (mémo détaillé) » est écrit dans la page à sa génération, vers l'aperçu
  // (modal_app._add_first_round_cta) : il suit le droit du lecteur ici, donc aussi dans les mémos déjà en ligne.
  function aimDeepen() {
    var href = state.role === 'owner' || state.role === 'member' ? cockpitHref() : '';
    if (href) Array.prototype.forEach.call(document.querySelectorAll('a[data-pp-deepen]'), function (a) { a.setAttribute('href', href); });
  }

  function checkAccess() {
    if (state.role || (!session() && !GRANT)) { syncAccount(); return Promise.resolve(!!state.role); }
    return api('/access').then(function (a) {
      if (!a.ok) return false;
      state.role = a.role;
      state.email = a.email;
      state.company = a.company || '';
      state.fund = a.fund || '';
      state.open = a.cockpit_open === true;
      if (a.head) state.head = a.head;
      injectCss();
      if (READER && !GUEST) startReader();
      else { stopGuest(); startEditor(); whenStan(mountStan); }
      mountGesture();
      aimDeepen();
      return true;
    }).catch(function () { return false; }).then(function (member) { syncAccount(); return member; });
  }
  function injectCss() {
    if (document.getElementById('ppme-css')) return;
    setTimeout(recolorEditorCss, 0);         // 17/10 — la barre aux couleurs du fonds en marque blanche
    var css = el('style', { id: 'ppme-css' });
    css.textContent = [
      // 03/11 — FR / EN : la même pastille que le cockpit /cibles ; la note d'une traduction automatique
      '.ppme-lang{display:inline-flex;align-items:center;gap:2px;padding:2px;margin:0 6px 0 0;background:#fff;border:1px solid #D5E7DF;border-radius:8px;font:700 11px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.04em;flex:0 0 auto;vertical-align:middle}',
      '.ppme-lang button{font:inherit;color:#56695D;background:none;border:0;border-radius:6px;padding:5px 8px;margin:0;cursor:pointer;min-height:0;height:auto;box-shadow:none;line-height:1}',
      '.ppme-lang button:hover{background:#EEF6F2;color:#0B3B2C}',
      '.ppme-lang button.on{background:#0B3B2C;color:#fff;cursor:default}',
      '.sidebar>.ppme-lang{align-self:flex-start;margin:0 0 12px}',
      '.ppme-lang.ppme-lang-float{position:fixed;top:10px;left:10px;z-index:960;box-shadow:0 4px 14px rgba(11,59,44,.12)}',
      '.ppme-langnote{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:0 0 14px;padding:9px 13px;border:1px solid #D5E7DF;border-radius:10px;background:#F6FAF8;color:#335F4A;font:500 13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}',
      '.ppme-langnote a{color:#177A55;font-weight:700;text-decoration:underline}',
      '.ppme-langnote .ppme-spin{flex:0 0 auto}',
      // la barre d'édition, en tête du mémo (comme celle du dossier comité du cockpit)
      '.ppme-dbar{position:sticky;top:10px;z-index:905;display:flex;flex-wrap:wrap;align-items:center;gap:2px;margin:0 0 18px;padding:7px 8px;background:#fff;border:1px solid #D5E7DF;border-radius:12px;box-shadow:0 6px 18px rgba(11,59,44,.08);font:500 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;color:#0B3B2C}',
      '.ppme-dbar button{font:inherit;font-size:13px;line-height:1;color:#0B3B2C;background:none;border:1px solid transparent;border-radius:7px;padding:6px 7px;cursor:pointer;white-space:nowrap;margin:0;box-shadow:none;min-height:0;height:auto}',
      '.ppme-dbar button:hover{background:#EEF6F2;border-color:#D5E7DF}',
      '.ppme-dbar button:disabled{opacity:.35;cursor:default;background:none;border-color:transparent}',
      '.ppme-dbar{flex-wrap:nowrap;justify-content:space-between;align-items:flex-start}',
      '.ppme-dbar-tools{display:flex;flex-wrap:wrap;align-items:center;gap:2px;flex:1 1 auto;min-width:0}',
      '.ppme-dbar-side{display:flex;align-items:center;gap:2px;flex:0 0 auto;margin-left:6px}',
      '.ppme-sep{width:1px;height:20px;background:#D5E7DF;margin:0 3px}',
      '.ppme-dbar.ppme-narrow{flex-wrap:wrap;row-gap:4px}',
      '.ppme-dbar.ppme-narrow .ppme-dbar-tools{flex:1 1 100%}',
      '.ppme-dbar.ppme-narrow .ppme-dbar-side{margin-left:auto}',
      '.ppme-dbar .ppme-st{font-size:11px;font-weight:600;color:#177A55;padding:6px 3px}',
      '.ppme-dbar .ppme-st.dirty,.ppme-dbar .ppme-st.saving{color:#56695D}',
      '.ppme-dbar .ppme-st.error,.ppme-dbar .ppme-st.conflict{color:#B45309}',
      '.ppme-dbar .ppme-savebtn{border-color:#C9DDD0;color:#177A55;font-weight:700;background:#fff}',
      '.ppme-dbar .ppme-savebtn:hover{background:#EAF2EC;border-color:#177A55}',
      // 13/11 (Antoine) — trois exports : le 2-pager en plein vert (le plus mis en avant), le PDF et le deck en contour
      '.ppme-dbar .ppme-pager{background:#177A55;color:#fff;border-color:#177A55;font-weight:800;padding:7px 13px;box-shadow:0 2px 8px rgba(23,122,85,.35)}',
      '.ppme-dbar .ppme-pager:hover{background:#12684A;border-color:#12684A}',
      '.ppme-dbar .ppme-pdf{background:#fff;color:#177A55;border-color:#177A55;font-weight:700;padding:7px 11px;margin-left:4px}',
      '.ppme-dbar .ppme-human{background:#FFF4CC;color:#6A4916;border-color:#E8C468;font-weight:700}',
      '.ppme-dbar .ppme-human:hover{background:#FDE9A8;border-color:#C99A2E}',
      '.ppme-dbar .ppme-human.ppme-human-done{background:#FFFAEB}',
      '.ppme-dbar button[hidden]{display:none!important}',
      '.ppme-hr-back{position:fixed;inset:0;z-index:2147483002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(16,56,37,.5)}',
      '.ppme-hr-dialog{width:min(680px,100%);max-height:90vh;overflow:auto;box-sizing:border-box;padding:18px 20px;border-radius:12px;background:#fff;color:#244938;font:14px/1.55 system-ui,sans-serif;text-align:left;box-shadow:0 16px 60px rgba(16,56,37,.33)}',
      '.ppme-hr-dialog header{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:17px}',
      '.ppme-hr-dialog .ppme-hr-x{padding:0 4px;border:0;background:none;color:#244938;font-size:25px;line-height:1;cursor:pointer}',
      '.ppme-hr-help{margin:6px 0 10px;color:#668577;font-size:12px}',
      // 22/10 (Alexandre) — « Relire et valider l'avis proposé » était un bouton brut dans l'encadré
      // sous la conviction : les mêmes boutons que la barre, dans l'encadré comme dans le popup
      '.ppme-hr-body button,.ppme-human-review button{display:inline-flex;align-items:center;margin:10px 8px 4px 0;padding:7px 12px;border:1px solid #E8C468;border-radius:8px;background:#FFF4CC;color:#6A4916;font:700 13px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}',
      '.ppme-hr-body button:hover,.ppme-human-review button:hover{background:#FDE9A8;border-color:#C99A2E}',
      '.ppme-hr-body button.ppme-hr-go,.ppme-human-review button.ppme-hr-go{background:#177A55;border-color:#177A55;color:#fff}',
      '.ppme-hr-body button.ppme-hr-go:hover,.ppme-human-review button.ppme-hr-go:hover{background:#12684A;border-color:#12684A}',
      '.ppme-hr-body button:disabled,.ppme-human-review button:disabled{opacity:.6;cursor:default}',
      // 13/11 (Antoine) — « Discuter avec Alexandre » : le lien discret au pied de l'avis humain, puis la fenêtre
      // jaune (QR code du 2-pager), pensée d'abord pour un téléphone : champs en 16 px (pas de zoom iOS), 360 px de large
      '.ppme-hr-foot{display:flex;justify-content:flex-end;margin:12px 0 0;padding:10px 0 0;border-top:1px solid #F1E3B8}',
      '.ppme-hr-foot[hidden]{display:none}',
      '.ppme-hr-foot .ppme-hr-discuss{margin:0;padding:4px 2px;border:0;background:none;color:#6A4916;font:600 13px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:right;text-decoration:underline;text-underline-offset:2px;cursor:pointer}',
      '.ppme-hr-foot .ppme-hr-discuss:hover{color:#4F350E}',
      '.ppme-hr-dialog.ppme-disc{width:min(540px,100%);max-height:90vh;max-height:calc(100dvh - 24px);padding:18px 18px 4px;border:1.5px solid #E8C468;border-radius:16px;background:#FFF4CC;color:#6A4916;font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}',
      // la page du mémo style ses p et ses strong (taille, couleur, césure) : la fenêtre garde les siens
      '.ppme-disc p{color:#6A4916;font-size:14px;line-height:1.5;hyphens:manual;word-break:normal}',
      '.ppme-hr-dialog.ppme-disc header{align-items:flex-start;font-size:18px;line-height:1.25}',
      '.ppme-hr-dialog.ppme-disc header strong{min-width:0;overflow-wrap:anywhere;color:#6A4916;font-weight:800;letter-spacing:-.01em}',
      '.ppme-hr-dialog.ppme-disc .ppme-hr-x{flex:0 0 auto;min-width:32px;min-height:32px;margin:-4px -6px 0 0;border-radius:8px;color:#6A4916}',
      '.ppme-hr-dialog.ppme-disc .ppme-hr-x:hover{background:#FDE9A8}',
      '.ppme-disc .ppme-disc-intro{margin:8px 0 12px;font-size:13.5px}',
      '.ppme-disc-note{max-height:30vh;overflow:auto;margin:0 0 12px;padding:10px 12px;border:1px solid #E8C468;border-left:4px solid #C99A2E;border-radius:10px;background:#FFFDF4}',
      '.ppme-disc-note[hidden]{display:none}',
      '.ppme-disc .ppme-disc-note strong,.ppme-disc-k{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#8A6417}',
      '.ppme-disc .ppme-disc-note p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;color:#3F2C0C}',
      '.ppme-disc-note.ppme-disc-none{border-style:dashed;border-left-width:1px;background:none}',
      '.ppme-disc .ppme-disc-none p{margin:0;color:#6A4916}',
      '.ppme-disc-k{margin:0 0 6px}',
      '.ppme-disc-starts{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}',
      '.ppme-disc-starts button{flex:0 1 auto;max-width:100%;margin:0;padding:8px 12px;border:1px solid #E8C468;border-radius:999px;background:#fff;color:#6A4916;font:600 13px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;cursor:pointer}',
      '.ppme-disc-starts button:hover{background:#FDE9A8;border-color:#C99A2E}',
      '.ppme-disc-f{display:block;margin:0 0 10px;color:#6A4916;font-size:12.5px;font-weight:700}',
      '.ppme-disc-f span{display:block;margin:0 0 4px}',
      '.ppme-disc-f input,.ppme-disc-f textarea{display:block;box-sizing:border-box;width:100%;margin:0;padding:10px 11px;border:1px solid #E8C468;border-radius:9px;background:#fff;color:#244938;font:400 16px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif}',
      '.ppme-disc-f textarea{min-height:96px;resize:vertical}',
      '.ppme-disc-f input:focus,.ppme-disc-f textarea:focus{outline:2px solid #C99A2E;outline-offset:1px;border-color:#C99A2E}',
      '.ppme-disc button:focus-visible{outline:2px solid #6A4916;outline-offset:2px}',
      '.ppme-disc-hp{position:absolute!important;left:-9999px;width:1px;height:1px;overflow:hidden}',
      '.ppme-disc .ppme-disc-fine{margin:0 0 12px;font-size:12px;color:#8A6417}',
      '.ppme-disc-foot{position:sticky;bottom:0;margin:0 -4px;padding:10px 4px 12px;border-top:1px solid #F1E3B8;background:#FFF4CC}',
      '.ppme-disc .ppme-disc-status{margin:0 0 8px;font-size:13px;font-weight:600}',
      '.ppme-disc .ppme-disc-status:empty{display:none}',
      '.ppme-disc .ppme-disc-status.err{padding:9px 11px;border-radius:9px;background:#FDECEC;color:#B42318}',
      '.ppme-disc-act{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}',
      '.ppme-disc-act button{margin:0;padding:10px 16px;border:1px solid #E8C468;border-radius:10px;background:#fff;color:#6A4916;font:700 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}',
      '.ppme-disc-act button:hover{background:#FDE9A8;border-color:#C99A2E}',
      '.ppme-disc-act .ppme-disc-send{background:#6A4916;border-color:#6A4916;color:#fff}',
      '.ppme-disc-act .ppme-disc-send:hover{background:#4F350E;border-color:#4F350E}',
      '.ppme-disc-act button:disabled{opacity:.6;cursor:default}',
      '.ppme-disc-done{margin:0 0 14px}',
      '.ppme-disc .ppme-disc-done p{margin:10px 0 14px;padding:12px 14px;border:1px solid #E8C468;border-radius:10px;background:#fff;color:#3F2C0C;font-size:14.5px;font-weight:600}',
      '@media (max-width:480px){.ppme-hr-back.ppme-disc-back{align-items:flex-start;padding:8px}.ppme-hr-dialog.ppme-disc{max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);padding:16px 14px 2px}.ppme-disc-starts button{flex:1 1 100%;border-radius:12px}.ppme-disc-f textarea{min-height:84px}.ppme-disc-act button{flex:1 1 auto}}',
      '.ppme-dbar .ppme-pdf:hover{background:#EAF2EC;border-color:#12684A}',
      '.ppme-dbar .ppme-pdf[aria-busy="true"]{opacity:.8;cursor:progress}',
      '.ppme-dbar .ppme-deck{background:#fff;color:#177A55;border-color:#177A55;font-weight:700;padding:7px 11px;margin-left:4px}',
      '.ppme-dbar .ppme-deck:hover{background:#EAF2EC;border-color:#12684A}',
      '.ppme-dbar .ppme-login{background:#0B3B2C;color:#fff;border-color:#0B3B2C;font-weight:700;padding:7px 11px;margin-right:4px}',
      '.ppme-dbar .ppme-login:hover{background:#0D4A34;border-color:#0D4A34}',
      '.ppme-dbar .ppme-planbtn{font-weight:700}',
      '.ppme-editorial .ppme-editorial-tools{position:sticky;top:0;z-index:905;margin:0 0 16px;display:flex;flex-flow:row nowrap;align-items:center;gap:6px;min-width:0;max-width:100%;width:100%;box-sizing:border-box;padding:6px;background:#fff;border:1px solid #D5E7DF;border-radius:12px;box-shadow:0 6px 18px rgba(11,59,44,.08)}',
      '.ppme-editorial .ppme-editorial-tools.ppme-tools-closed{width:fit-content}',
      '.ppme-editorial .ppme-editorial-tools>.ppme-dbar{position:static;margin:0;padding:0;border:0;border-radius:0;box-shadow:none;flex:1 1 0;min-width:0;max-width:100%;flex-wrap:nowrap;align-items:center;justify-content:flex-start;gap:6px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;scrollbar-width:thin}',
      '.ppme-editorial .ppme-editorial-tools>.ppme-dbar .ppme-dbar-tools,.ppme-editorial .ppme-editorial-tools>.ppme-dbar .ppme-dbar-side{flex:0 0 auto;flex-wrap:nowrap;max-width:none;min-width:0;order:0;margin:0}',
      '.ppme-editorial .ppme-editorial-tools>.ppme-dbar .ppme-dbar-side button{max-width:none;white-space:nowrap}',
      '.ppme-editorial .ppme-editorial-tools>.ppme-dbar .ppme-readnote{flex:0 0 auto;white-space:nowrap;line-height:1.2}',
      '.ppme-editorial .ppme-editorial-tools>.ppme-dbar .ppme-st{display:none}',
      '.ppme-editorial .ppme-editorial-tools>.ppme-dbar[hidden]{display:none!important}',
      '.ppme-editorial .ppme-editorial-toggle{flex:0 0 auto;white-space:nowrap;font:600 12px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;color:#177A55;background:#F4FAF6;border:1px solid #C8E6D5;border-radius:8px;padding:8px 10px;min-height:36px;cursor:pointer}',
      '.ppme-editorial .ppme-editorial-toggle:after{content:"▾";margin-left:7px}.ppme-editorial .ppme-editorial-toggle[aria-expanded="true"]:after{content:"▴"}',
      '.ppme-editorial .ppme-editorial-toggle:hover{background:#F4FAF6}.ppme-editorial .ppme-editorial-toggle:focus-visible{outline:2px solid #177A55;outline-offset:3px}',
      '.ppme-reader .ppme-railpop{position:absolute;top:calc(100% + 6px);left:6px;z-index:906;width:min(340px,calc(100vw - 28px));max-height:min(70vh,560px);overflow:auto;margin:0!important;box-shadow:0 12px 30px rgba(11,59,44,.2)!important}',
      '.ppme-toast-wait .ppme-spin{flex:0 0 auto;margin-right:2px}',
      // ── la lecture (11/10) : la grammaire du dossier comité, sur la page ──
      '.ppme-read .section-container>h2.section-title::before{content:var(--ppme-kicker,none);display:block;font:800 11px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.16em;color:#177A55;margin:0 0 8px}',
      '.ppme-read .section-container>h2.section-title::after{content:"";display:block;width:38px;height:3px;border-radius:2px;background:#177A55;margin:12px 0 0}',
      '.ppme-read .section-container>h2.section-title{font-size:22px!important;font-weight:800!important;letter-spacing:-.015em;margin-bottom:22px!important}',
      '.ppme-read .content-area .section-container h3{font-size:17px;font-weight:700;color:#0B3B2C;margin:30px 0 12px;padding:0 0 0 12px;border-left:3px solid #177A55;line-height:1.35}',
      // 11/10 soir (Antoine) — les titres des cadrans SWOT (Forces, Faiblesses…) ont déjà leur
      // soulignement de couleur : pas de barre verticale en plus
      '.ppme-read .content-area .swot-item h3,.ppme-read .content-area .sg-box h3{padding-left:0;border-left:0}',
      // 11/10 soir — « Télécharger le modèle Excel interactif » : bords arrondis, comme les autres boutons
      '.content-area a[href*=".xlsx"]{border-radius:10px}',
      '.ppme-read .content-area .section-container h4:not(.ppme-r-c){font-size:15.5px;font-weight:700;color:#0B3B2C;margin:24px 0 8px}',
      '.ppme-read .content-area .section-container h5:not(.ppme-r-c){font:800 11px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#177A55;margin:24px 0 10px}',
      '.ppme-read .content-area p.ppme-r-head{font-size:16.5px;font-weight:700;color:#0B3B2C;margin:26px 0 10px;padding-left:12px;border-left:3px solid #177A55;line-height:1.35}',
      '.ppme-read .content-area p.ppme-r-sub{font-weight:700;color:#0B3B2C;margin:20px 0 6px}',
      '.ppme-read .content-area p.ppme-r-div{display:flex;align-items:center;gap:14px;margin:34px 0 18px;font:800 11px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#56695D}',
      '.ppme-read .content-area p.ppme-r-div>hr{flex:1 1 auto;margin:0;border:0;border-top:1px solid #DCE5DF;max-width:none}',
      '.ppme-read .content-area p.ppme-r-div>b,.ppme-read .content-area p.ppme-r-div>strong{color:#56695D;font-weight:800}',
      '.ppme-read .content-area .ppme-r-divb{display:flex;align-items:center;gap:14px;margin:40px 0 22px;font:800 11px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#56695D}',
      '.ppme-read .content-area .ppme-r-divb::before,.ppme-read .content-area .ppme-r-divb::after{content:"";flex:1 1 auto;height:1px;background:#DCE5DF}',
      '.ppme-read .content-area hr.ppme-r-hr{display:none}',
      // les angles de la piste d'audit : le bandeau vert du dossier comité (la page ne charge pas l'EB Garamond)
      '.ppme-read .content-area [style*="Garamond"]{font-family:inherit!important}',
      '.ppme-read .content-area .angle-deep-dive>h4:first-child{font-size:16px!important;font-weight:800!important;color:#0B6B35!important;line-height:1.35!important;background:#F1F6F2;border:0!important;border-radius:12px;box-shadow:inset 4px 0 0 #177A55;padding:13px 18px 13px 20px!important;margin:30px 0 14px!important;max-width:none}',
      // les cartes : des éléments voisins qui ne font qu'un (bords, fond, coins arrondis)
      '.ppme-read .content-area .ppme-r-c{display:flow-root;background:#fff;border:solid #DCE5DF;border-width:0 1px;padding:0 20px 10px;margin:0!important;max-width:none}',
      '.ppme-read .content-area ul.ppme-r-c>li:last-child,.ppme-read .content-area ol.ppme-r-c>li:last-child{margin-bottom:0}',
      '.ppme-read .content-area .ppme-r-c1{border-top-width:1px;border-radius:14px 14px 0 0;padding-top:16px;margin-top:16px!important}',
      '.ppme-read .content-area .ppme-r-cz{border-bottom-width:1px;border-radius:0 0 14px 14px;padding-bottom:16px;margin-bottom:16px!important}',
      '.ppme-read .content-area .ppme-r-c1.ppme-r-cz{border-radius:14px}',
      '.ppme-read .content-area ul.ppme-r-c,.ppme-read .content-area ol.ppme-r-c{padding-left:40px}',
      // la tête d'une carte : un intertitre (synergie) ou un intitulé, puis un filet
      '.ppme-read .content-area h4.ppme-r-c1{font-size:16px;font-weight:700;color:#0B3B2C;line-height:1.35;padding-bottom:14px;box-shadow:inset 0 -1px 0 #E9EFEB;margin-bottom:0!important}',
      '.ppme-read .content-area h4.ppme-r-c1+.ppme-r-c{padding-top:14px}',
      '.ppme-read .content-area p.ppme-r-head.ppme-r-c1{border-left-width:1px;border-left-color:#DCE5DF;padding-left:20px;font:800 11.5px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#177A55;padding-bottom:6px;margin-bottom:0!important}',
      '.ppme-read .content-area p.ppme-r-head.ppme-r-c1>b,.ppme-read .content-area p.ppme-r-head.ppme-r-c1>strong{color:#177A55;font-weight:800}',
      // les champs « Type : … » : l'intitulé en surtitre vert, la valeur dessous
      '.ppme-read .content-area p.ppme-r-field>b:first-child,.ppme-read .content-area p.ppme-r-field>strong:first-child{display:block;font:800 11px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#177A55!important;margin:0 0 4px}',
      '.ppme-read .content-area p.ppme-r-field{padding-top:4px;padding-bottom:12px}',
      // les points numérotés « 1. … » : la pastille verte du dossier comité
      '.ppme-read .content-area p.ppme-r-num{position:relative;padding-left:40px;margin-top:14px}',
      '.ppme-read .content-area p.ppme-r-num>b:first-child,.ppme-read .content-area p.ppme-r-num>strong:first-child{position:absolute;left:0;top:1px;width:26px;height:26px;border-radius:50%;background:#EAF2EC;color:#0B6B35!important;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center}',
      // les questions : la pastille Q, la question en gras, le constat, l'évaluation en couleur
      '.ppme-read .content-area .ppme-r-qacard{background:#FBFCFE}',
      '.ppme-read .content-area p.ppme-r-q{font-weight:600;color:#0B3B2C;padding-bottom:8px}',
      '.ppme-read .content-area p.ppme-r-q>b:first-child,.ppme-read .content-area p.ppme-r-q>strong:first-child{display:inline-block;background:#0B3B2C;color:#fff!important;border-radius:6px;padding:1px 7px;margin-right:8px;font-size:12px;line-height:1.6;vertical-align:1px}',
      '.ppme-read .content-area p.ppme-r-qa{color:#2A523F}',
      '.ppme-read .content-area p.ppme-r-eval{font-weight:700}',
      '.ppme-read .content-area p.ppme-r-eval::before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;margin:0 8px 1px 0;background:#8AAA9B}',
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-ok{color:#0B6B35}.ppme-read .content-area p.ppme-r-eval.ppme-r-ok::before{background:#177A55}',
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-ko{color:#B42318}.ppme-read .content-area p.ppme-r-eval.ppme-r-ko::before{background:#E5484D}',
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-warn{color:#8A5A00}.ppme-read .content-area p.ppme-r-eval.ppme-r-warn::before{background:#E0A526}',
      // dans une carte, l'évaluation en est le pied, teinté selon le verdict
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-c{font-weight:600;padding-top:10px;padding-bottom:12px;background:#F8FBFA;box-shadow:inset 0 1px 0 #E9EFEB}',
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-c.ppme-r-ok{background:#F1FAF4}',
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-c.ppme-r-ko{background:#FDF3F3}',
      '.ppme-read .content-area p.ppme-r-eval.ppme-r-c.ppme-r-warn{background:#FFF8EA}',
      '.ppme-read .content-area h4.ppme-r-q{font-size:15px}',
      // 19/10 — la chaîne de valeur : des intertitres lisibles ; en lecture, le Top 3 en tête et les
      // étapes repliées sur leur titre et leur score
      '.ppme-read .content-area .ppme-r-vcsub{font-family:inherit!important;font-size:14.5px!important;font-weight:700!important;line-height:1.35;color:#0B3B2C!important;letter-spacing:0;text-transform:none;margin:22px 0 8px!important}',
      '.ppme-read .content-area .ppme-r-vcchips>span{font-size:12.5px!important;padding:3px 9px!important;line-height:1.45}',
      '.ppme-reading .content-area .ppme-r-vcflow{display:flex;flex-direction:column}',
      '.ppme-reading .content-area .ppme-r-vcflow>.ppme-r-vcpre{order:0}',
      '.ppme-reading .content-area .ppme-r-vcflow>.ppme-r-vctop{order:1}',
      '.ppme-reading .content-area .ppme-r-vcflow>.ppme-r-vcdesc{order:2}',
      '.ppme-reading .content-area .ppme-r-vcflow>.ppme-r-vcrest{order:3}',
      '.ppme-reading .content-area .ppme-r-vcflow>hr{margin:10px 0 0!important}',
      '.ppme-reading .content-area h3.ppme-r-vcdeshead{cursor:pointer}',
      '.ppme-read .content-area h4.ppme-r-vchead{position:relative;cursor:pointer;margin:0!important;padding:16px 40px 4px 0!important;border-top:1px solid #DCE5DF!important;font-size:16px;line-height:1.35}',
      '.ppme-read .content-area h4.ppme-r-vchead::after{content:"";position:absolute;right:12px;top:21px;width:8px;height:8px;border:solid #177A55;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .15s}',
      '.ppme-read .content-area h4.ppme-r-vchead.ppme-r-vcopen{padding-bottom:12px!important}',
      '.ppme-read .content-area h4.ppme-r-vchead.ppme-r-vcopen::after{top:25px;transform:rotate(-135deg)}',
      '.ppme-reading .content-area h4.ppme-r-vchead:hover{color:#177A55}',
      // à l'édition le titre s'écrit (curseur texte) ; le chevron, lui, replie
      '.ppme-editing:not(.ppme-reading) .content-area h4.ppme-r-vchead{cursor:text}',
      '.ppme-editing:not(.ppme-reading) .content-area h4.ppme-r-vchead::after{cursor:pointer}',
      '.ppme-editing .content-area .section-container[contenteditable="true"] details>summary{cursor:pointer}',
      '.ppme-reading .content-area .ppme-r-vchead:focus-visible,.ppme-reading .content-area .ppme-r-vcdeshead:focus-visible{outline:2px solid #177A55;outline-offset:3px}',
      '.ppme-read .content-area .ppme-r-vcscore{margin-top:8px!important;margin-bottom:14px!important}',
      '@media screen{.ppme-read .content-area .ppme-r-vcshut{display:none!important}'
        + '.ppme-reading .content-area h3.ppme-r-vcdeshead::after{content:' + JSON.stringify(en
          ? 'Click a stage to expand it, or this heading to expand them all.'
          : 'Cliquez sur une étape pour la déplier, ou sur ce titre pour toutes les déplier.')
        + ';display:block;margin-top:5px;font-size:13px;font-weight:500;letter-spacing:0;color:#56695D}'
        + '.ppme-reading .content-area h3.ppme-r-vcdeshead.ppme-r-vcall::after{content:' + JSON.stringify(en
          ? 'Click this heading to collapse every stage.' : 'Cliquez sur ce titre pour toutes les replier.') + '}}',
      // 19/10 — les sources numérotées comme les renvois [n] du texte (_base.css retire les numéros
      // de #sources) ; la source visée par un renvoi surlignée, sous la barre du mémo et non derrière
      // 22/10 (Alexandre) — les matrices de sensibilité MOIC / IRR (capture × prix) se lisaient avec
      // une barre de défilement horizontale : chaque matrice prend toute la largeur, ses colonnes se
      // partagent la place (mémos déjà publiés ; les nouveaux sortent ainsi de html_table_renderer)
      // (_base.css fige les tableaux des sections financières : display:block, max-content, nowrap ;
      // d'où l'id dans les sélecteurs, pour passer devant)
      '.content-area div[style*="flex:1;min-width:340px"]{flex:1 1 100%!important;min-width:0!important}',
      '.content-area div[style*="min-width:340px"] .table-container{overflow-x:visible!important}',
      '.content-area div[style*="min-width:340px"] table,#financial-forecast div[style*="min-width:340px"] table,#roi-analysis div[style*="min-width:340px"] table{display:table!important;table-layout:fixed!important;width:100%!important;max-width:100%!important;min-width:0!important}',
      '.content-area div[style*="min-width:340px"] td,#financial-forecast div[style*="min-width:340px"] table td,#roi-analysis div[style*="min-width:340px"] table td{display:table-cell!important;min-width:0!important;white-space:normal!important;overflow-wrap:break-word}',
      '.content-area div[style*="min-width:340px"] tr+tr>td:first-child,#financial-forecast div[style*="min-width:340px"] table tr+tr>td:first-child,#roi-analysis div[style*="min-width:340px"] table tr+tr>td:first-child{white-space:nowrap!important}',
      '.content-area div[style*="min-width:340px"] tr:first-child>td:first-child{width:19%}',
      '.content-area #sources ol{counter-reset:ppme-src}',
      '.content-area #sources ol:has(>li[id^="src-"]){margin-left:0!important;padding-left:0!important}',
      '.content-area #sources ol>li[id^="src-"]{counter-increment:ppme-src;position:relative;padding-left:3.1em!important;scroll-margin-top:96px!important}',
      '.content-area #sources ol>li[id^="src-"]::before{content:"[" counter(ppme-src) "]"!important;display:inline!important;position:absolute;left:0;top:0;font-weight:650;color:#177A55;font-variant-numeric:tabular-nums}',
      '.content-area #sources li[id^="src-"]:target{background:#FFF4CC;border-radius:6px;box-shadow:0 0 0 5px #FFF4CC}',
      '@media (max-width:700px){.content-area #sources ol>li[id^="src-"]{scroll-margin-top:170px!important}}',
      '@media print{.ppme-read .section-container>h2.section-title::before,.ppme-read .section-container>h2.section-title::after{display:none}}',
      '.ppme-account{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin:2px 0 14px;font:500 12px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#56695D}',
      '.ppme-acc-who{color:#177A55;font-weight:600;max-width:100%;overflow-wrap:anywhere;line-height:1.35}',
      '.ppme-acc-btn{font:inherit;font-weight:700;color:#0B3B2C;background:#fff;border:1px solid #D5E7DF;border-radius:999px;padding:4px 10px;cursor:pointer;line-height:1.2}',
      '.ppme-acc-btn:hover{background:#EEF6F2}',
      '.ppme-acc-btn.ppme-acc-in{color:#fff;background:#0B3B2C;border-color:#0B3B2C}',
      '.ppme-acc-btn.ppme-acc-in:hover{background:#0D4A34}',
      '.ppme-dlg-login{margin-left:6px;font:inherit;font-weight:700;color:#fff;background:#0B3B2C;border:0;border-radius:8px;padding:5px 10px;cursor:pointer}',
      // la fenêtre « Synthétiser en deck »
      '.ppme-dlg-back{position:fixed;inset:0;z-index:2147483002;background:rgba(11,59,44,.42);display:flex;align-items:center;justify-content:center;padding:16px}',
      '.ppme-dlg-back[hidden]{display:none}',
      '.ppme-dlg{position:relative;width:min(620px,100%);max-height:calc(100vh - 32px);overflow:auto;background:#fff;border-radius:16px;box-shadow:0 24px 60px rgba(11,59,44,.35);padding:24px 24px 18px;font:400 14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#0B3B2C}',
      '.ppme-dlg h2{font-size:19px;font-weight:800;margin:0 30px 6px 0;color:#0B3B2C;letter-spacing:-.01em}',
      '.ppme-dlg-intro{margin:0 0 14px;color:#4F6357;font-size:13.5px}',
      '.ppme-dlg-x{position:absolute;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:8px;background:none;font-size:22px;line-height:1;color:#56695D;cursor:pointer}',
      '.ppme-dlg-x:hover{background:#EEF6F2}',
      '.ppme-dlg-modes{display:flex;flex-direction:column;gap:8px}',
      '.ppme-dlg-mode{display:flex;gap:11px;align-items:flex-start;padding:11px 13px;border:1.5px solid #DCE5DF;border-radius:12px;cursor:pointer;background:#fff}',
      '.ppme-dlg-mode:hover{border-color:#C9DDD0}',
      '.ppme-dlg-mode.is-on{border-color:#177A55;background:#F1F6F2;box-shadow:0 0 0 3px rgba(23,122,85,.12)}',
      '.ppme-dlg-mode input{margin:3px 0 0;accent-color:#177A55;flex:0 0 auto}',
      '.ppme-dlg-mtxt{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.ppme-dlg-mhead{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
      '.ppme-dlg-mhead b{font-size:14.5px;color:#0B3B2C}',
      '.ppme-dlg-mtxt small{font-size:12.5px;color:#56695D}',
      '.ppme-dlg-tag{font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#2F5F9E;background:#EAF1FB;border-radius:999px;padding:2px 8px}',
      '.ppme-dlg-tag.ok{color:#0B6B35;background:#EAF2EC}',
      '.ppme-dlg-cost{margin:12px 0 0;font-size:12.5px;color:#56695D}',
      '.ppme-dlg-cost[hidden],.ppme-dlg-modes[hidden],.ppme-dlg-run[hidden],.ppme-dlg-err[hidden]{display:none}',
      '.ppme-dlg-cost.ppme-dlg-human{margin-top:6px;color:#6A4916;font-weight:600}',      // 13/11 — l'avis humain, à sa couleur
      '.ppme-dlg-wait{margin:6px 0;color:#56695D}',
      '.ppme-dlg-run{display:flex;align-items:center;gap:12px;margin:8px 0 2px;padding:16px;border-radius:12px;background:#F8FBFA;font-weight:600}',
      '.ppme-dlg-time{margin-left:auto;color:#56695D;font-weight:500;font-variant-numeric:tabular-nums}',
      '.ppme-spin{width:18px;height:18px;border-radius:50%;border:2.5px solid #C9DDD0;border-top-color:#177A55;animation:ppme-spin 0.9s linear infinite;flex:0 0 auto}',
      '@keyframes ppme-spin{to{transform:rotate(360deg)}}',
      '.ppme-dlg-err{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#FDECEC;color:#B42318;font-size:13px}',
      '.ppme-dlg-act{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}',
      '.ppme-dlg-act button{font:inherit;font-weight:700;border-radius:9px;padding:9px 14px;cursor:pointer;border:1px solid #D5E7DF;background:#fff;color:#0B3B2C}',
      '.ppme-dlg-act .ppme-dlg-go{background:#177A55;border-color:#177A55;color:#fff}',
      '.ppme-dlg-act .ppme-dlg-go:hover{background:#12684A}',
      '.ppme-dlg-act button:disabled{opacity:.6;cursor:default}',
      // « Mettre en forme et exporter en PDF » est long : sous 1700 px, la mention « Enregistrement
      // automatique » (au repos) laisse sa place pour que la barre tienne sur une ligne
      '@media (max-width:1700px){.ppme-dbar .ppme-st.generic{display:none}}',
      '.ppme-hintx{font-size:12px;color:#B45309;margin-left:6px}',
      '.ppme-readnote{display:none;font-size:12.5px;color:#56695D;padding:0 6px}',
      '.ppme-reading .ppme-dbar .ppme-edonly{display:none}',
      '.ppme-reading .ppme-readnote{display:inline}',
      '.ppme-reader .section-container{scroll-margin-top:var(--ppme-reader-bar-h,84px)}',
      '@media (max-width:640px){.ppme-dbar{overflow-x:auto;top:0;margin:0 0 14px;border-radius:0 0 12px 12px;scrollbar-width:none}.ppme-dbar::-webkit-scrollbar{display:none}.ppme-dbar-tools{flex-wrap:nowrap;flex:0 0 auto}.ppme-dbar-side{order:-1;margin:0 8px 0 0}.ppme-dbar .ppme-pager{order:-3}.ppme-dbar .ppme-pdf{order:-2}.ppme-dbar .ppme-savebtn{order:-1}.ppme-dbar .ppme-st.generic{display:none}}',
      // 13/11 — lecteur sur téléphone : le 2-pager puis « Se connecter » sur la première rangée, la barre garde sa hauteur
      '@media (max-width:640px){.ppme-reader .ppme-dbar{overflow:visible;flex-wrap:wrap}.ppme-reader .ppme-dbar-tools{flex:1 1 100%;max-width:100%;flex-wrap:wrap}.ppme-reader .ppme-dbar-side{order:0;flex:1 1 auto;min-width:0;max-width:100%;flex-wrap:wrap;margin:0}.ppme-reader .ppme-dbar-side button{max-width:100%;white-space:normal}.ppme-reader .ppme-dbar .ppme-pager{order:-4}.ppme-reader .ppme-dbar .ppme-login{order:-3}.ppme-reader .ppme-readnote{flex:1 1 180px;line-height:1.4}}',
      // le document : tout le texte se modifie, les îlots d'origine sont signalés
      '.ppme-editing .section-container[contenteditable="true"]{outline:none;cursor:text;scroll-margin-top:84px;caret-color:#177A55}',
      '.ppme-editing .section-container[contenteditable="true"]:focus-within{box-shadow:0 0 0 2px #177A5540,0 1px 4px rgba(11,59,44,.06)}',
      '.ppme-editing:not(.ppme-reading) [data-pp-island]:not(script):not(style){cursor:default;outline:1px dashed #CBDDD5;outline-offset:4px;border-radius:4px}',
      '.ppme-editing:not(.ppme-reading) .ppme-off{opacity:.5;border-style:dashed!important}',
      '.ppme-flash{animation:ppme-flash .9s ease}',
      '@keyframes ppme-flash{from{background:#EAF2EC}to{background:transparent}}',
      '.ppme-dragging{opacity:.4}',
      // les outils d'un bloc
      '.ppme-hl-box{position:absolute;z-index:899;pointer-events:none;outline:1.5px dashed #177A55;outline-offset:3px;border-radius:3px;background:rgba(23,122,85,.035)}',
      '.ppme-hl-box.fin{outline:1px solid rgba(23,122,85,.55);outline-offset:1px;background:rgba(23,122,85,.06)}',
      '.ppme-handle{position:absolute;z-index:901;width:22px;height:22px;margin:0;padding:0;border:1px solid #DCE5DF;border-radius:6px;background:#fff;color:#8AAA9B;font:700 12px/20px system-ui,-apple-system,sans-serif;letter-spacing:-2px;text-align:center;cursor:grab;box-shadow:0 1px 3px rgba(11,59,44,.12)}',
      '.ppme-handle:hover,.ppme-handle:focus-visible{color:#177A55;border-color:#C9DDD0;background:#F6FBF8}',
      '.ppme-handle.fin{width:18px;height:18px;font-size:10px;line-height:16px;border-radius:5px}',
      '.ppme-handle[hidden],.ppme-hl-box[hidden],.ppme-drop[hidden],.ppme-linkpop[hidden]{display:none!important}',
      '.ppme-drop{position:absolute;z-index:902;height:3px;background:#177A55;border-radius:3px;pointer-events:none;box-shadow:0 0 0 2px #177A5533}',
      // le contenu du dossier, à la place du menu le temps de l'édition
      '.ppme-rail{margin:14px 0 16px;padding:12px 10px 12px 12px;background:#fff;border:1px solid #D5E7DF;border-radius:12px;box-shadow:0 1px 3px rgba(11,59,44,.06);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}',
      '.ppme-rail[hidden]{display:none}',
      '.ppme-rail-h b{display:block;font-size:11.5px;font-weight:750;letter-spacing:.08em;text-transform:uppercase;color:#0B3B2C}',
      '.ppme-rail-h span{display:block;margin:3px 0 8px;font-size:11.5px;line-height:1.4;color:#56695D}',
      '.ppme-rail ol{list-style:none;margin:0;padding:0}',
      '.ppme-rail li{display:flex;align-items:flex-start;gap:6px;padding:3px 2px;margin:0;border-radius:6px;list-style:none}',
      '.ppme-rail li::before,.ppme-rail li::marker{content:none}',
      '.ppme-rail li:hover{background:#F5F9F7}',
      '.ppme-rail li.ppme-over-top{box-shadow:inset 0 2px 0 #177A55}',
      '.ppme-rail li.ppme-over-bottom{box-shadow:inset 0 -2px 0 #177A55}',
      '.ppme-rgrip{flex:none;width:12px;color:#9AB8AA;font-size:11px;line-height:18px;cursor:grab;user-select:none;letter-spacing:-2px}',
      '.ppme-rail input{flex:none;width:14px;height:14px;margin:2px 0 0;accent-color:#177A55;cursor:pointer}',
      '.ppme-rail-t{flex:1;min-width:0;padding:0;border:0;background:none;font:inherit;font-size:12.5px;line-height:1.35;text-align:left;color:#3B614F;cursor:pointer;overflow-wrap:break-word}',
      '.ppme-rail,.ppme-rail *{hyphens:none!important;-webkit-hyphens:none!important;word-break:normal!important}',
      '.ppme-rail-t:hover{color:#177A55;text-decoration:underline}',
      '.ppme-rail li.off .ppme-rail-t{color:#9AB8AA;text-decoration:line-through}',
      '.ppme-rail li.fixed .ppme-rail-t{font-weight:600;color:#0B3B2C}',
      '.ppme-rail-more{flex:none;border:0;background:none;color:#56695D;border-radius:6px;padding:0 6px;font-size:15px;line-height:18px;cursor:pointer;opacity:0}',
      '.ppme-rail li:hover .ppme-rail-more,.ppme-rail-more:focus{opacity:1}',
      '@media (hover:none){.ppme-rail-more{opacity:1}}',
      '.ppme-rail-add{margin-top:8px;width:100%;border:1px dashed #C9DDD0;background:#F6FBF8;color:#177A55;border-radius:8px;padding:7px;font:700 12px system-ui,-apple-system,sans-serif;cursor:pointer}',
      '.ppme-rail-add:hover{background:#EAF2EC}',
      // 16/10 — les modèles de mémo : le bloc sous le plan, et ses deux fenêtres
      '.ppme-tpl-rail{margin-top:12px;padding-top:11px;border-top:1px solid #DCE5DF;display:flex;flex-direction:column;gap:6px}',
      '.ppme-tpl-h{font:800 10.5px system-ui,-apple-system,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#56695D}',
      '.ppme-tpl-btn{width:100%;text-align:left;border:1px solid #D5E7DF;background:#fff;color:#0B3B2C;border-radius:8px;padding:7px 9px;font:700 12px system-ui,-apple-system,sans-serif;cursor:pointer}',
      '.ppme-tpl-btn:hover{border-color:#C9DDD0;background:#F6FBF8}',
      '.ppme-tpl-btn.main{border-color:#177A55;color:#0B6B35;background:#F1F6F2}',
      '.ppme-tpl-btn.main:hover{background:#EAF2EC}',
      '.ppme-tpl-lock{font:500 11.5px/1.4 system-ui,-apple-system,sans-serif;color:#56695D}',
      '.ppme-tpl-trial{font:700 11px/1.35 system-ui,-apple-system,sans-serif;color:#0B6B35;background:#EAF2EC;border-radius:8px;padding:4px 8px}',
      '.ppme-dlg.ppme-tpl-dlg.wide{width:min(760px,100%)}',
      '.ppme-tpl-form{display:flex;flex-direction:column;gap:12px}',
      '.ppme-tpl-field{display:flex;flex-direction:column;gap:5px}',
      '.ppme-tpl-field label,.ppme-tpl-sub b{font-weight:800;font-size:12.5px;color:#0B3B2C}',
      '.ppme-tpl-input{font:inherit;font-size:14px;border:1.5px solid #D5E7DF;border-radius:9px;padding:8px 10px;color:#0B3B2C;background:#fff}',
      '.ppme-tpl-input:focus,.ppme-tpl-brief textarea:focus{outline:none;border-color:#177A55;box-shadow:0 0 0 3px rgba(23,122,85,.14)}',
      '.ppme-tpl-modes{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;font-size:13px}',
      '.ppme-tpl-modes select{min-width:200px}',
      '.ppme-tpl-radio{display:flex;align-items:center;gap:4px;cursor:pointer}',
      '.ppme-tpl-radio input{accent-color:#177A55}',
      '.ppme-tpl-sub{display:flex;flex-direction:column;gap:2px;margin-top:4px}',
      '.ppme-tpl-sub span{font-size:12px;color:#56695D}',
      '.ppme-tpl-plan{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px;max-height:40vh;overflow:auto;padding-right:4px;position:relative}',
      '.ppme-tpl-sec{border:1px solid #DCE5DF;border-radius:9px;padding:4px 9px;background:#fff}',
      '.ppme-tpl-sec.custom{border-color:#177A55;background:#F6FBF8;padding:10px 12px}',
      '.ppme-tpl-row{display:flex;align-items:center;gap:9px;min-width:0}',
      '.ppme-tpl-n{flex:0 0 20px;height:20px;border-radius:50%;background:#E9EFEB;color:#56695D;font:800 10.5px/20px system-ui,sans-serif;text-align:center}',
      '.ppme-tpl-sec.custom .ppme-tpl-n{background:#177A55;color:#fff}',
      '.ppme-tpl-name{flex:1 1 auto;min-width:0;font-size:13px;font-weight:600;color:#0B3B2C;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.ppme-tpl-sec.custom .ppme-tpl-name{font-size:14px;font-weight:800}',
      '.ppme-tpl-sub b em{font-style:normal;font-weight:600;color:#56695D;margin-left:8px;font-size:12px}',
      '.ppme-tpl-yours{display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:11px;background:#F1F6F2;border:1px solid #C9DDD0}',
      '.ppme-tpl-yours>div{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.ppme-tpl-yours b{font-size:13.5px;color:#0B6B35}',
      '.ppme-tpl-yours span{font-size:12.5px;color:#2A523F}',
      '.ppme-tpl-yours.none{background:#FFF8EB;border-color:#F1D79A}',
      '.ppme-tpl-yours.none b{color:#8A5A00}',
      '.ppme-tpl-jump{flex:0 0 auto;border:0;border-radius:8px;background:#177A55;color:#fff;font:700 12.5px system-ui,-apple-system,sans-serif;padding:7px 10px;cursor:pointer}',
      '.ppme-tpl-jump:hover{background:#12684A}',
      '.ppme-tpl-chips{display:flex;gap:5px;flex:0 0 auto}',
      '.ppme-tpl-chip{font-size:10.5px;font-weight:700;border-radius:999px;padding:2px 8px;background:#E9EFEB;color:#56695D;white-space:nowrap}',
      '.ppme-tpl-chip.custom{background:#177A55;color:#fff}',
      '.ppme-tpl-chip.pdf{background:#EAF2EC;color:#0B6B35}',
      '.ppme-tpl-chip.off{background:#F8FBFA;color:#9AB8AA}',
      '.ppme-tpl-brief{display:flex;flex-direction:column;gap:4px;margin:9px 0 0 31px}',
      '.ppme-tpl-brief span{font-size:11.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#0B6B35}',
      '.ppme-tpl-brief textarea{font:inherit;font-size:13.5px;line-height:1.45;border:1.5px solid #CFE7D9;border-radius:9px;padding:8px 10px;resize:vertical;min-height:62px;background:#fff;color:#0B3B2C}',
      '.ppme-tpl-brief textarea.bad{border-color:#E5484D;box-shadow:0 0 0 3px rgba(229,72,77,.12)}',
      '.ppme-tpl-brief small{font-size:11.5px;color:#56695D}',
      '.ppme-tpl-removed{font-size:12.5px;color:#56695D;border:1px dashed #D5E7DF;border-radius:10px;padding:8px 11px}',
      '.ppme-tpl-dlg .ppme-tpl-removed summary{cursor:pointer;font:700 13px system-ui,-apple-system,sans-serif;color:#0B3B2C;list-style-position:inside}',
      '.ppme-tpl-removed ul{margin:6px 0 4px 18px;padding:0}',
      '.ppme-tpl-removed small{display:block;font-size:11.5px}',
      '.ppme-tpl-note{margin:0;font-size:12px;color:#56695D}',
      '.ppme-tpl-def{display:flex;gap:10px;align-items:flex-start;padding:11px 13px;border:1.5px solid #DCE5DF;border-radius:12px;cursor:pointer}',
      '.ppme-tpl-def input{margin-top:3px;accent-color:#177A55;flex:0 0 auto}',
      '.ppme-tpl-def span{display:flex;flex-direction:column;gap:2px}',
      '.ppme-tpl-def b{font-size:13.5px;color:#0B3B2C}',
      '.ppme-tpl-def small{font-size:12px;color:#56695D}',
      '.ppme-tpl-ok{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:10px 6px 2px}',
      '.ppme-tpl-check{width:48px;height:48px;border-radius:50%;background:#177A55;color:#fff;font:800 24px/48px system-ui,sans-serif}',
      '.ppme-tpl-ok b{font-size:17px;color:#0B3B2C}',
      '.ppme-tpl-ok ul{margin:4px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:5px;font-size:13.5px;color:#4F6357}',
      '.ppme-tpl-account{align-self:center;margin-right:auto;font-weight:700;color:#177A55;text-decoration:none}',
      '.ppme-tpl-account:hover{text-decoration:underline}',
      '.ppme-editing:not(.ppme-reading) .sidebar>.sb-nav-heading,.ppme-editing:not(.ppme-reading) .sidebar>a.nav-item[href^="#"]{display:none!important}',
      '.ppme-reading:not(.ppme-reader) .ppme-rail{display:none}',
      '.ppme-menu{position:absolute;z-index:2147483002;min-width:210px;padding:4px;background:#fff;border:1px solid #D5E7DF;border-radius:10px;box-shadow:0 10px 30px rgba(11,59,44,.18)}',
      '.ppme-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:8px 10px;border-radius:7px;font:500 13px system-ui,-apple-system,sans-serif;color:#0B3B2C;cursor:pointer}',
      '.ppme-menu button:hover{background:#EEF6F2}',
      '.ppme-menu button:disabled{opacity:.4;cursor:default;background:none}',
      '.ppme-menu button.danger{color:#B42318}',
      '.ppme-linkpop{position:absolute;z-index:903;display:flex;gap:2px;padding:3px;background:#0B3B2C;border-radius:8px;box-shadow:0 6px 18px rgba(11,59,44,.25)}',
      '.ppme-linkpop button{color:#fff;font:600 12px system-ui,-apple-system,sans-serif;background:none;border:0;padding:5px 8px;border-radius:6px;cursor:pointer}',
      '.ppme-linkpop button:hover{background:#ffffff26}',
      '.ppme-save{background:#177A55!important;color:#fff!important;border-color:#177A55!important;margin-left:auto}',
      // le mémo dans l'onglet Historique du poste de travail
      '.ppme-memo{margin:0 0 18px;padding:14px 16px;border:1px solid #dfe7e2;border-radius:14px;background:#fff}',
      '.ppme-memo-k{display:block;margin-bottom:6px;font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#087b4c}',
      '.ppj-shell .ppme-memo-now{margin:0 0 6px;font-weight:600;font-size:13px}',
      '.ppme-vlist{list-style:none;margin:10px 0 0;padding:0}',
      '.ppme-vlist li{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #E9EFEB;font-size:12.5px}',
      '.ppme-vlist button{border:1px solid #d9e5dd;background:#fff;border-radius:999px;padding:4px 10px;font:700 11.5px system-ui;cursor:pointer}',
      '.ppme-toast,.ppme-preview{position:fixed;left:50%;transform:translateX(-50%);bottom:76px;z-index:2147483001;display:flex;gap:10px;align-items:center;max-width:min(680px,calc(100vw - 32px));padding:10px 14px;background:#0B3B2C;color:#fff;border-radius:12px;font-size:13.5px;box-shadow:0 10px 30px rgba(11,59,44,.3)}',
      '.ppme-preview{top:16px;bottom:auto;background:#FFF8E8;color:#5C4400;border:1px solid #F3D08A}',
      '.ppme-toast button,.ppme-preview button{border:0;border-radius:999px;padding:6px 12px;font-weight:700;font-size:12.5px;font-family:inherit;cursor:pointer;background:#fff;color:#0B3B2C}',
      '.ppme-x{background:none!important;color:inherit!important;font-size:18px!important;padding:0 4px!important}',
      '.ppme-n{font-weight:700;color:#0E6B37;min-width:34px}',
      '.ppme-what{flex:1;min-width:0}',
      '.ppme-cur{font-size:12px;color:#0E6B37;background:#EAF2EC;border-radius:999px;padding:2px 9px}',
      // le chat (onglet du poste de travail Stan)
      '.ppj-shell .ppme-chatview{overflow:hidden}',
      '.ppj-shell .ppme-hint{margin:0;font-size:12.5px;color:#637569}',
      '.ppme-msgs{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:4px 2px}',
      '.ppme-msg{max-width:92%;padding:10px 12px;border-radius:12px;font-size:13.5px;line-height:1.5}',
      '.ppme-msg.me{align-self:flex-end;background:#EAF2EC}',
      '.ppme-msg.stan{align-self:flex-start;background:#fff;border:1px solid #DCE5DF}',
      '.ppme-who{font-size:11.5px;color:#637569;margin-bottom:4px}',
      '.ppme-text{white-space:pre-wrap}',
      '.ppj-shell .ppme-wait{color:#637569;font-style:italic;margin:0}',
      '.ppme-prop{margin-top:10px;padding:10px;border:1px solid #C9DDD0;border-radius:10px;background:#fff}',
      '.ppj-shell .ppme-why{margin:4px 0 8px;font-size:12.5px;color:#4F6357}',
      '.ppme-op{margin:8px 0;padding-top:8px;border-top:1px dashed #DCE5DF}',
      '.ppj-shell .ppme-op-h{font-size:12px;font-weight:700;color:#0E6B37;margin:0 0 4px}',
      '.ppme-before{font-size:12.5px;color:#B42318;text-decoration:line-through;margin-bottom:4px}',
      '.ppme-after{font-size:12.5px;color:#0E6B37}',
      '.ppme-link{border:0;background:none;color:#3B6652;text-decoration:underline;font-size:12px;padding:4px 0;cursor:pointer;font-family:inherit}',
      '.ppme-prop-actions{display:flex;gap:8px;margin-top:8px}',
      '.ppme-prop-actions button{border:1px solid #DCE5DF;background:#fff;border-radius:999px;padding:6px 14px;font-weight:700;font-size:12.5px;font-family:inherit;cursor:pointer}',
      '.ppme-status{display:inline-block;margin-top:8px;font-size:12px;font-weight:700;border-radius:999px;padding:3px 10px}',
      '.ppme-status.accepted{background:#EAF2EC;color:#0E6B37}',
      '.ppme-status.declined{background:#E9EFEB;color:#637569}',
      '.ppme-form{display:flex;gap:8px;align-items:flex-end}',
      '.ppj-shell .ppme-form textarea{flex:1;margin:0;resize:vertical;min-height:64px;border:1px solid #cbdcd2;border-radius:12px;padding:10px;font:13.5px system-ui}',
      '.ppme-form button{border:0;border-radius:999px;padding:10px 16px;font-weight:700;font-size:13px;font-family:inherit;cursor:pointer}',
      '.ppme-hl{outline:3px solid #E0A526!important;outline-offset:3px;background:#FFF8E8!important;transition:background .3s}',
      // résultats : livrables, constats sourcés, agents
      '.ppme-cite{border:0;background:#E9EFEB;color:#3B6652;border-radius:6px;padding:0 6px;margin:0 1px;font-size:11.5px;font-family:inherit;cursor:pointer}',
      '.ppme-doc{background:#fff;border:1px solid #E9EFEB;border-radius:8px;padding:8px 10px;margin:6px 0;max-height:320px;overflow:auto}',
      '.ppme-findings{margin:6px 0;padding-left:18px}',
      '.ppj-shell .ppme-findings li{margin:4px 0;font-size:13px;line-height:1.45}',
      '.ppme-src{font-size:11.5px;color:#3B6652}',
      '.ppj-shell .ppme-impact{font-size:12.5px;font-weight:600;margin:6px 0}',
      '.ppme-sources{font-size:12px;margin-top:6px}',
      '.ppj-shell .ppme-sources>summary{font-size:12.5px!important;font-weight:600;cursor:pointer}',
      '.ppme-sources ol{padding-left:18px;margin:4px 0}',
      '.ppj-shell .ppme-sources li{font-size:12px;margin:2px 0}',
      '.ppme-sources a{color:#3B6652;word-break:break-word}',
      '.ppj-shell .ppme-est{font-size:12px;color:#637569;margin:4px 0 0}',
      '.ppj-shell .ppme-stale{font-size:12px;color:#7A5A00;margin:8px 0 0}',
      '.ppme-bar{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:10px}',
      '.ppme-bar button{border:1px solid #d9e5dd;background:#fff;color:#294137;border-radius:999px;padding:7px 13px;font:700 12px/1.3 system-ui;cursor:pointer}',
      '.ppme-bar button:hover{background:#edf6f0}',
      '.ppme-bar .ppme-go{background:#177A55;color:#fff;border-color:#177A55}',
      '.ppme-bar .ppme-go:hover{background:#12684A}',
      // 13/11 — le 2-pager dans l'en-tête du poste de travail Stan : plein vert, avant le PDF
      '.ppj-shell .ppj-head-btn[data-head="pager"]{background:#177A55;border-color:#177A55;color:#fff;font-weight:800}',
      '.ppj-shell .ppj-head-btn[data-head="pager"]:hover{background:#12684A;border-color:#12684A}',
      '.ppme-bar button:disabled{opacity:.55;cursor:wait}',
      '.ppme-confirm{margin-top:10px;padding:10px;border-radius:10px;background:#FFF1D6;color:#5C4400}',
      '.ppj-shell .ppme-confirm p{margin:0}',
      // la librairie : les agents nés des prochaines actions
      '.ppme-lib .ppme-agent{padding:12px 14px;border:1px solid #dfe7e2;border-radius:12px;background:#fff;font-size:13px}',
      '.ppj-shell .ppme-empty{margin:0;padding:14px;border:1px dashed #cbdcd2;border-radius:12px;color:#536b60;font-size:13px}',
      '.ppme-code{max-height:300px;overflow:auto;margin:8px 0 0;padding:10px;background:#0B3B2C;color:#DCE5DF;border-radius:10px;font-size:11.5px;line-height:1.45;white-space:pre}',
      '.ppme-improve{margin-top:8px}',
      '.ppj-shell .ppme-improve textarea{margin:0}',
      // la prochaine action de Stan, dans la carte « Objectif closing » du Parcours
      '.ppj-quest:has(.ppme-nba.ppme-has-nba) .ppj-next-cta{display:none}',
      '.ppme-nba{margin-top:14px;padding:14px 16px;border-radius:14px;background:#ffffff12;border:1px solid #ffffff2e;color:#fff;font-size:12.5px;line-height:1.55}',
      '.ppme-nba-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;margin-bottom:12px}',
      '.ppme-nba .ppme-kicker{font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8FD8AF}',
      '.ppme-nba-meta{display:flex;gap:6px;flex-wrap:wrap}',
      '.ppme-main{margin:0 0 14px}',
      '.ppj-shell .ppj-quest .ppme-nba p{margin:0 0 8px;line-height:1.55}',
      '.ppme-nba .ppme-why strong,.ppme-nba .ppme-todo strong{color:#fff;font-weight:600}',
      '.ppme-nba .ppme-cta{display:flex;width:100%;justify-content:center;align-items:center;gap:8px;margin:0;padding:12px 16px;border:1px solid #177A55;border-radius:12px;background:#177A55;color:#fff;font:700 13.5px/1.3 system-ui;cursor:pointer;box-shadow:0 4px 14px #177A5555}',
      '.ppme-nba .ppme-cta:hover{background:#12684A;border-color:#12684A}',
      '.ppme-nba .ppme-cta:disabled{opacity:.6;cursor:wait}',
      '.ppme-links{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-top:12px}',
      '.ppme-more{border:0;background:none;padding:0;color:#C8DCD3;font:600 12px system-ui;cursor:pointer}',
      '.ppme-more:hover{color:#fff}',
      '.ppme-options{display:grid;gap:6px;margin-top:10px}',
      '.ppme-option{display:block;width:100%;text-align:left;padding:10px 12px;border:1px solid #ffffff24;border-radius:10px;background:#ffffff0f;color:#fff;font:inherit;cursor:pointer}',
      '.ppme-option:hover{background:#ffffff1c}',
      '.ppme-option:disabled{opacity:.55;cursor:wait}',
      '.ppme-option strong{display:block;font-size:12.5px;color:#fff}',
      '.ppme-refs .ppme-cite{margin:2px 6px 2px 0}',
      '.ppme-option small{display:block;margin-top:2px;font-size:11.5px;line-height:1.45;color:#C8DCD3}',
      '.ppme-detail{margin-top:12px;padding-top:10px;border-top:1px solid #ffffff1f}',
      '.ppj-shell .ppj-quest .ppme-detail>summary{font-size:12px!important;font-weight:600;color:#C8DCD3;cursor:pointer}',
      '.ppj-shell .ppj-quest .ppme-detail p{margin:8px 0 0;color:#C8DCD3;font-size:12px}',
      '.ppme-catchup{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;margin-top:12px;padding-top:10px;border-top:1px solid #ffffff1f;font-size:12px;color:#C8DCD3}',
      '.ppme-catchup>span{flex-basis:100%}',
      '.ppme-done-k{display:block;margin-bottom:4px;font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8FD8AF}',
      '.ppme-result{max-height:240px;overflow:auto;white-space:pre-wrap;margin:8px 0 2px;padding:10px 12px;border:1px solid #ffffff1f;border-radius:10px;background:#ffffff10;color:#fff;font-size:12.5px;line-height:1.55}',
      '.ppj-shell .ppj-quest .ppme-todo{margin:12px 0 0;color:#EAF3EF}',
      '.ppj-shell .ppj-quest .ppme-attached{margin:6px 0 12px;color:#C9F5DA;font-size:12px}',
      '.ppme-nba .ppme-chip{font-size:11px;font-weight:700;border-radius:999px;padding:2px 9px;background:#ffffff1f;color:#fff}',
      '.ppme-nba .ppme-chip.sig-go{background:#177A5555;color:#C9F5DA}',
      '.ppme-nba .ppme-chip.sig-wait{background:#E0A52655;color:#FFE6B0}',
      '.ppme-nba .ppme-chip.sig-stop{background:#E5484D55;color:#FFD0D2}',
      '.ppj-shell .ppj-quest .ppme-nba p{margin:0 0 6px}',
      '.ppj-shell .ppme-nba .ppme-unc,.ppj-shell .ppme-nba .ppme-why{color:#C8DCD3;font-size:12.5px}',
      '.ppme-nba .ppme-unc strong{color:#fff}',
      '.ppme-nba .ppme-act-type{display:block;margin-bottom:4px;font-size:11px;font-weight:700;color:#8FD8AF}',
      '.ppme-nba .ppme-act-title{display:block;margin:0 0 10px;font-size:16px;line-height:1.35;color:#fff}',
      '.ppj-shell .ppme-nba .ppme-est{font-size:11.5px;color:#9FC2B2}',
      '.ppme-nba .ppme-step{border:0;background:none;padding:0;color:#8FD8AF;font:600 11.5px system-ui;text-decoration:underline;cursor:pointer;text-align:left}',
      '.ppj-shell .ppme-nba .ppme-stale{color:#FFE6B0}',
      '.ppj-shell .ppme-nba .ppme-wait{color:#C8DCD3}',
      '.ppme-nba .ppme-cite{background:#ffffff1f;color:#fff}',
      '.ppme-nba-run{margin:0 0 12px;padding:10px 12px;border-radius:10px;background:#ffffff12}',
      '.ppme-nba-run strong{display:block;color:#C9F5DA}',
      '.ppme-nba-run small{display:block;margin-top:2px;color:#9FC2B2;font-size:11.5px}',
      '.ppme-nba .ppme-bar button{border-color:#ffffff33;background:#ffffff14;color:#fff}',
      '.ppme-nba .ppme-bar button:hover{background:#ffffff26}',
      '.ppme-nba .ppme-bar .ppme-go{background:#177A55;border-color:#177A55;box-shadow:0 4px 14px #177A5555}',
      '.ppme-nba .ppme-icon{min-width:34px;padding:7px 10px}',
      '.ppme-nba .ppme-confirm{background:#ffffff1a;color:#fff}',
      // les images et les vidéos : sélection, poignées, outils, recadrage, plein écran (10/10, v9)
      '.ppme-editing:not(.ppme-reading) figure.pp-img,.ppme-editing:not(.ppme-reading) figure.pp-embed,.ppme-editing:not(.ppme-reading) .img-col img{cursor:pointer}',
      '.ppme-editing:not(.ppme-reading) figure.pp-embed:not(.ppme-sel-on) .pp-embed-box::after{content:"";position:absolute;inset:0;cursor:pointer}',
      '.ppme-editing figure.pp-img figcaption,.ppme-editing figure.pp-embed figcaption{cursor:text;outline:none}',
      '.ppme-msel{position:absolute;z-index:904;pointer-events:none;outline:2px solid #177A55;outline-offset:2px;border-radius:4px}',
      '.ppme-msel[hidden],.ppme-mbar[hidden],.ppme-msize[hidden]{display:none!important}',
      '.ppme-mh{position:absolute;width:12px;height:12px;margin:-7px 0 0 -7px;background:#fff;border:2px solid #177A55;border-radius:3px;pointer-events:auto;touch-action:none;box-shadow:0 1px 3px rgba(11,59,44,.25)}',
      '.ppme-mh-nw{left:0;top:0;cursor:nwse-resize}.ppme-mh-ne{left:100%;top:0;cursor:nesw-resize}.ppme-mh-sw{left:0;top:100%;cursor:nesw-resize}.ppme-mh-se{left:100%;top:100%;cursor:nwse-resize}',
      '.ppme-mh-w{left:0;top:50%;cursor:ew-resize}.ppme-mh-e{left:100%;top:50%;cursor:ew-resize}',
      '.ppme-msel.ppme-noresize .ppme-mh{display:none}',
      '.ppme-msize{position:absolute;right:6px;bottom:6px;padding:3px 8px;border-radius:999px;background:#0B3B2C;color:#fff;font:700 11px/1.2 system-ui,-apple-system,sans-serif}',
      '.ppme-mbar{position:absolute;z-index:906;display:flex;flex-wrap:wrap;align-items:center;gap:1px;max-width:min(600px,calc(100vw - 12px));padding:3px;background:#0B3B2C;border-radius:10px;box-shadow:0 8px 24px rgba(11,59,44,.3)}',
      '.ppme-mbar button{color:#fff;font:600 12px/1 system-ui,-apple-system,sans-serif;background:none;border:0;padding:6px 8px;border-radius:7px;cursor:pointer;white-space:nowrap;margin:0;min-height:0;box-shadow:none}',
      '.ppme-mbar button:hover{background:#ffffff26}',
      '.ppme-mbar button.on,.ppme-mbar button.go{background:#177A55}',
      '.ppme-mbar button.danger:hover{background:#B42318}',
      '.ppme-msep{width:1px;height:18px;background:#ffffff33;margin:0 3px}',
      '.ppme-crop{position:absolute;z-index:905;touch-action:none}',
      '.ppme-crop-shade{position:absolute;inset:0;overflow:hidden;pointer-events:none}',
      '.ppme-crop-hole{position:absolute;box-shadow:0 0 0 9999px rgba(11,59,44,.55)}',
      '.ppme-crop-rect{position:absolute;outline:2px solid #fff;cursor:move;touch-action:none}',
      '.ppme-ch{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;background:#fff;border:2px solid #177A55;border-radius:3px;touch-action:none}',
      '.ppme-ch-nw{left:0;top:0;cursor:nwse-resize}.ppme-ch-n{left:50%;top:0;cursor:ns-resize}.ppme-ch-ne{left:100%;top:0;cursor:nesw-resize}.ppme-ch-e{left:100%;top:50%;cursor:ew-resize}',
      '.ppme-ch-se{left:100%;top:100%;cursor:nwse-resize}.ppme-ch-s{left:50%;top:100%;cursor:ns-resize}.ppme-ch-sw{left:0;top:100%;cursor:nesw-resize}.ppme-ch-w{left:0;top:50%;cursor:ew-resize}',
      '.ppme-lightbox{position:fixed;inset:0;z-index:2147483003;display:flex;align-items:center;justify-content:center;background:rgba(11,59,44,.88);cursor:zoom-out}',
      '.ppme-lightbox img{max-width:94vw;max-height:90vh;object-fit:contain;border-radius:8px;box-shadow:0 12px 60px rgba(0,0,0,.5);background:#fff}',
      '.ppme-lb-x{position:absolute;top:14px;right:18px;border:0;background:none;color:#fff;font-size:30px;line-height:1;cursor:pointer}',
      '.ppme-menu button.ppme-tip{font-size:12px;color:#56695D}',
      // le dossier comité imprimé : la page de garde (avec le sommaire), les sections cochées, sans barre ni panneaux
      '.ppme-print-cover{display:none}',
      '@media print{@page{size:A4;margin:14mm 12mm 16mm}'
        + 'html,body{background:#fff!important}'
        + '.sidebar,.ppme-ui,.ppme-toast,.ppme-dbar,.ppme-rail,.ppme-handle,.ppme-hl-box,.ppme-drop,.ppme-menu,.ppme-linkpop,#stan-sidebar,#stan-fabBtn,.ppj-shell,.ppj-fab,[id^="pp-rdv"],[class^="pp-rdv"]{display:none!important}'
        + '.ppme-print-off{display:none!important}'
        + '.ppme-off{opacity:1!important;border-style:solid!important}'
        + '[contenteditable]{outline:none!important;box-shadow:none!important}'
        + '[data-pp-island]{outline:none!important}'
        + '.main-wrapper{display:block!important;margin:0!important;padding:0!important}'
        + '.content-area{margin:0!important;padding:0!important;width:auto!important;max-width:none!important;overflow:visible!important}'
        + '.section-container{box-shadow:none!important;break-inside:auto}'
        + 'h1,h2,h3,h4,.section-title{break-after:avoid}'
        + 'img,table,figure,svg,canvas,blockquote{break-inside:avoid}'
        + 'table{width:100%!important;max-width:100%!important;table-layout:auto!important}'
        + 'td,th{white-space:normal!important;overflow-wrap:anywhere;word-break:break-word}'
        + '.section-container,.section-container *{overflow:visible!important}'
        + '.ppme-print-cover{display:block!important;break-after:page;margin:0;padding:28mm 0 0}'
        + '.ppme-print-cover h1{font-size:30px;margin:8px 0}'
        + '.ppme-print-cover p{margin:0 0 16mm;color:#4F6357;font-size:12px}'
        + '.ppme-print-cover h2{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#0E6B37;margin:0 0 8px;padding-bottom:6px;border-bottom:2px solid #177A55}'
        + '.ppme-print-toc{margin:0;padding-left:20px;font-size:13px;line-height:1.9}'
        + '.ppme-print-k{font-size:10px;letter-spacing:.16em;font-weight:700;color:#0E6B37}}'
    ].join('\n');
    document.head.appendChild(css);
  }

  // pour TOUT lecteur (10/10, v9) : la mise en page que l'équipe a choisie — taille et place des
  // images, partage texte / image, vidéos. L'essentiel est aussi écrit sur les éléments eux-mêmes.
  function injectContentCss() {
    if (document.getElementById('ppme-content-css')) return;
    var css = el('style', { id: 'ppme-content-css' });
    css.textContent = [
      '.section-container::after{content:"";display:block;clear:both}',
      editorial ? '.ppme-editorial .split-container{display:flex;flex-flow:row nowrap;gap:24px}.ppme-editorial .split-container>.text-col{flex:1 1 0;max-width:none;min-width:0;width:auto}.ppme-editorial .split-container>.img-col{flex:0 0 var(--pp-img-w,40%);max-width:var(--pp-img-w,40%);min-width:0;width:auto}.ppme-editorial .img-col img{display:block;width:100%;height:auto;object-fit:contain}.ppme-editorial .section-container{list-style:none}.ppme-editorial .ppme-image-width{font:inherit;border:1px solid #D5E7DF;background:#fff;border-radius:6px;padding:6px;color:inherit}.ppme-editorial .pros-inline li{padding:0;border:0;display:list-item}.ppme-editorial .pros-inline ul{columns:1}.ppme-editorial .tb-eval{cursor:pointer}@media(max-width:700px){.ppme-editorial .split-container{flex-direction:column;gap:18px}.ppme-editorial .split-container>.text-col,.ppme-editorial .split-container>.img-col{flex:1 1 auto;max-width:100%;width:100%;position:static}}' : '',
      'figure.pp-img figcaption,figure.pp-embed figcaption{margin:6px 0 0;font-size:12.5px;line-height:1.45;color:#56695D;text-align:center}',
      'figure.pp-embed figcaption a{color:inherit}',
      editorial ? '.ppme-editorial .carousel-focus{outline:2px solid #177A55;outline-offset:6px;border-radius:8px;scroll-margin-top:var(--ppme-reader-bar-h,84px)}' : '',
      editorial ? '.ppme-editorial .editorial-market-intro{background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;padding:0!important;margin:28px 0!important}.ppme-editorial .editorial-market-intro>.section-title{margin:0 0 18px!important}.ppme-editorial .editorial-market-intro .opcard,.ppme-editorial .editorial-market-intro .art-mktcard,.ppme-editorial .editorial-market-intro .editorial-cover,.ppme-editorial .editorial-market-intro .ppme-r-c{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important}.ppme-editorial .editorial-market-intro .img-col img{width:100%!important;border:0!important}.ppme-editorial .editorial-market-intro .text-col>.lead{margin:0!important;font-size:16px!important;line-height:1.65!important}' : '',
      editorial ? '@media print{.ppme-editorial .editorial-deal-card.section-container{break-inside:auto!important;page-break-inside:auto!important}}' : '',
      '@media (min-width:1001px){.split-container[style*="--pp-img-w"]>.img-col{flex:0 0 var(--pp-img-w)!important;max-width:var(--pp-img-w)!important;min-width:0!important}'
        + '.split-container[style*="--pp-img-w"]>.text-col{flex:1 1 0!important;max-width:none!important}'
        + '.split-container[data-pp-img-side="left"]{flex-direction:row-reverse}}',
      '@media (max-width:700px){figure.pp-img[data-pp-align="left"],figure.pp-img[data-pp-align="right"],figure.pp-embed[data-pp-align="left"],figure.pp-embed[data-pp-align="right"]{float:none!important;width:100%!important;margin:12px 0!important}}',
      '@media print{figure.pp-embed .pp-embed-box{display:none!important}figure.pp-img,figure.pp-embed{break-inside:avoid}}'
      , editorial ? '@media print{.ppme-editorial .split-container{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;break-inside:auto!important}.ppme-editorial .split-container>.text-col{flex:1 1 0!important;width:auto!important;max-width:none!important}.ppme-editorial .split-container>.img-col{flex:0 0 var(--pp-img-w,40%)!important;width:var(--pp-img-w,40%)!important;max-width:var(--pp-img-w,40%)!important;min-width:0!important;position:static!important;align-self:flex-start;break-inside:avoid!important}.ppme-editorial .img-col img{max-height:190mm;object-fit:contain;break-inside:avoid!important}.ppme-editorial .editorial-market-intro{break-inside:avoid!important}.ppme-editorial .editorial-deal-card .section-title{break-after:avoid!important}.ppme-editorial .editorial-deal-card .section-title+*{break-before:avoid!important}.ppme-editorial .text-col p{orphans:3;widows:3}}' : ''
    ].join('\n');
    document.head.appendChild(css);
  }

  function injectEmbedCss() {
    if (!EMBED || document.getElementById('ppme-embed-css')) return;
    document.documentElement.classList.add('ppme-embed');
    var css = el('style', { id: 'ppme-embed-css' });
    css.textContent = [
      '.ppme-embed .sidebar,.ppme-embed #stan-fabBtn,.ppme-embed .ppj-fab{display:none!important}',
      '.ppme-embed .main-wrapper{display:block!important;padding:0!important;margin:0!important;max-width:none!important}',
      '.ppme-embed .content-area{padding:10px 14px 48px!important;margin:0!important;max-width:none!important;width:auto!important}',
      '.ppme-embed .ppme-dbar{top:0!important}',
      '.ppme-railpop{position:absolute;top:calc(100% + 6px);left:6px;z-index:906;width:min(340px,calc(100vw - 28px));max-height:min(70vh,560px);overflow:auto;margin:0!important;box-shadow:0 12px 30px rgba(11,59,44,.2)!important}',
      '.ppme-dbar .ppme-planbtn{font-weight:700}'
    ].join('\n');
    document.head.appendChild(css);
  }
  /* ── 24/12 — le mémo dans la nouvelle app (?embed=cockpit&coque=app) ─────────────────────────
   * L'app dessine la barre, le sommaire et les fenêtres AUTOUR de la page ; la page garde le document,
   * l'édition et l'enregistrement (mêmes fonctions, mêmes règles) et les deux se parlent par messages.
   * Ce bloc remplace seulement les endroits où la page montre son interface à elle. Sans &coque=app,
   * il ne s'exécute pas : la page publique et le cockpit d'aujourd'hui ne changent pas. */
  var COQUE = EMBED && !editorial && /[?&]coque=app(&|$)/.test(location.search) && !!cockpitOrigin();
  function monterCoque() {
    var origine = cockpitOrigin(), minuterie = 0, dernier = '', acces = 'attente', traduction = '', erreur = '';
    var avisN = 0, avisRuns = {}, garde = null, lu = '', luY = -1, repere = '', repereT = 0;
    var natif = { api: api, status: status, updateBar: updateBar, renderRail: renderRail, renderReaderRail: renderReaderRail,
      startReader: startReader, enterEditing: enterEditing, setReading: setReading, loadVersion: loadVersion, langNote: langNote,
      checkAccess: checkAccess, insertImage: insertImage, renderRailSoon: renderRailSoon, syncHumanButton: syncHumanButton };
    function poster(type, corps) {
      corps.type = 'proplace:memo:' + type;
      corps.record = record;
      try { window.parent.postMessage(corps, origine); } catch (_) { /* fenêtre parente fermée */ }
    }
    // l'état complet de la page, envoyé quand il change (regroupé : une frappe en déclenche plusieurs)
    function etat() {
      var h = state.head || {}, menu = [], groupe = null, info = tpl.info;
      Array.prototype.forEach.call(document.querySelectorAll('.sidebar .sb-nav-heading, .sidebar a.nav-item[href^="#"]'), function (n) {
        var titre = n.textContent.replace(/\s+/g, ' ').trim();
        if (n.matches('.sb-nav-heading')) { groupe = { titre: titre, entrees: [] }; menu.push(groupe); return; }
        var id = n.getAttribute('href').slice(1), cible = id && document.getElementById(id);
        if (!cible || !area.contains(cible)) return;
        if (!groupe) { groupe = { titre: '', entrees: [] }; menu.push(groupe); }
        groupe.entrees.push({ id: id, titre: titre });
      });
      var fiche = contactCard(), nomFiche = document.getElementById('fiche-contact');
      return { langue: VIEW_LANG, origine: MEMO_LANG, traduction: traduction, lecteur: READER, role: state.role, acces: acces,
        modifiable: doc.on, edition: doc.on && !doc.reading, statut: doc.state, erreur: erreur,
        version: { n: h.n || pageVersion() || 0, at: h.at || '', by: h.by || '', kind: h.kind || '' }, apercu: state.preview,
        annuler: !!(doc.history.length || doc.typing), retablir: !!doc.future.length,
        sections: sections().map(function (s) { return { id: s.id, titre: titleOf(s), pdf: inPdf(s.id) }; }),
        contact: fiche ? { titre: nomFiche ? nomFiche.textContent.replace(/\s+/g, ' ').trim() : 'Contact', pdf: inPdf('fiche-contact') } : null,
        menu: menu, verif: !!document.getElementById('pp-verification'), marque: !!h.white_label,
        humain: { valide: !!(humanReview && humanReview.note), visible: humanReviewShown() },
        modeles: info ? { permis: !!info.allowed, raison: info.reason || '', nombre: (info.templates || []).length } : null };
    }
    function dire() {
      document.documentElement.classList.toggle('ppme-coque-ecrit', doc.on && !doc.reading);
      if (minuterie) return;
      minuterie = setTimeout(function () {
        minuterie = 0;
        var e = etat(), cle = JSON.stringify(e);
        if (cle === dernier) return;
        dernier = cle;
        poster('etat', e);
      }, 40);
    }
    // où en est la lecture : la dernière partie passée sous le haut de la fenêtre
    function suivre() {
      var y = Math.round(window.scrollY), ici = '';
      var ids = etatIds();
      for (var i = 0; i < ids.length; i++) {
        var n = document.getElementById(ids[i]);
        if (n && n.getBoundingClientRect().top <= 130) ici = ids[i];
      }
      if (ids.length && window.innerHeight + y >= document.documentElement.scrollHeight - 4 && y > 0) ici = ids[ids.length - 1];
      if (repere && Date.now() < repereT) ici = repere; else repere = '';
      if (ici === lu && Math.abs(y - luY) < 16) return;
      lu = ici; luY = y;
      poster('lecture', { section: ici, y: y });
    }
    function etatIds() {
      var ids = [];
      Array.prototype.forEach.call(document.querySelectorAll('.sidebar a.nav-item[href^="#"]'), function (n) { ids.push(n.getAttribute('href').slice(1)); });
      sections().forEach(function (s) { if (ids.indexOf(s.id) < 0) ids.push(s.id); });
      ids = ids.filter(function (id) { var n = document.getElementById(id); return n && area.contains(n); });
      return ids.sort(function (a, b) { return document.getElementById(a).getBoundingClientRect().top - document.getElementById(b).getBoundingClientRect().top; });
    }

    /* la page prévient l'app là où elle aurait repeint sa barre, ouvert sa fenêtre ou affiché son avis */
    status = function (kind, detail) { natif.status(kind, detail); erreur = kind === 'error' && detail ? String((detail && detail.message) || detail) : ''; dire(); };
    updateBar = function () { natif.updateBar(); dire(); };
    renderRail = function () { natif.renderRail(); dire(); };
    renderReaderRail = function () { natif.renderReaderRail(); dire(); };
    renderRailSoon = function () { natif.renderRailSoon(); dire(); };
    syncHumanButton = function () { natif.syncHumanButton(); dire(); };
    startReader = function () { natif.startReader(); dire(); };
    enterEditing = function () { natif.enterEditing(); dire(); };
    setReading = function (on, silent) { natif.setReading(on, silent); dire(); };
    loadVersion = function (n, asHead) { return natif.loadVersion(n, asHead).then(function (c) { dire(); return c; }); };
    langNote = function (kind) { traduction = kind; natif.langNote(kind); dire(); };
    checkAccess = function () { return natif.checkAccess().then(function (membre) { acces = membre ? 'oui' : 'non'; dire(); return membre; }); };
    insertImage = function (sec, at, url, nw, nh) { var fig = natif.insertImage(sec, at, url, nw, nh); poster('avis', { id: '', texte: '', actions: [] }); return fig; };
    // un dernier enregistrement part même si l'app vient de refermer le dossier
    api = function (path, method, body) {
      if (path !== '/document' || method !== 'POST' || !body) return natif.api(path, method, body);
      var texte = JSON.stringify(body);
      if (texte.length > 30000) return natif.api(path, method, body);
      return fetch(API + path, { method: 'POST', headers: authHeaders({ 'Content-Type': 'application/json' }), credentials: 'omit', keepalive: true, body: texte })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j.status = r.status; return j; }); },
          function () { return natif.api(path, method, body); });
    };
    toast = function (text, actions) {
      var id = 'a' + (++avisN);
      avisRuns = {};
      avisRuns[id] = (actions || []).map(function (a) { return a.run; });
      poster('avis', { id: id, texte: String(text), actions: (actions || []).map(function (a) { return a.label; }) });
    };
    barHint = function (text) { poster('avis', { id: '', texte: String(text), actions: [] }); };
    exportPdf = askPdf = function () { poster('demande', { quoi: 'pdf' }); };
    openPager = function () { poster('demande', { quoi: 'pager' }); };
    openDeck = function () { poster('demande', { quoi: 'deck' }); };
    openVersions = function () { poster('demande', { quoi: 'versions' }); };
    openHumanDialog = function () { poster('demande', { quoi: 'avis' }); };
    openDiscuss = function () { poster('demande', { quoi: 'discuter' }); };
    login = function () { poster('demande', { quoi: 'connexion' }); };
    switchLang = function (lang) { poster('demande', { quoi: 'langue', langue: lang }); };

    /* les gestes demandés par l'app */
    function refus(texte) { return Promise.reject(new Error(texte)); }
    function reprendre() {
      if (!garde || !garde.startContainer.isConnected || !secOf(garde.startContainer)) return;
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(garde);
      garde = null;
    }
    // la partie du curseur, sinon celle qu'on lit
    function partie() {
      var sec = secOf(caretEl());
      if (sec && sec.id !== CONTACT) return sec;
      var ids = etatIds().filter(function (id) { return !!byId(id); });
      return byId(lu) || byId(ids[0]) || sections()[0] || null;
    }
    function bouton(cmd) {
      if (!doc.on || doc.reading) return refus(D.reading);
      if (!secOf(caretEl())) return refus(D.where);
      doc.bar.querySelector('[data-cmd="' + cmd + '"]').click();
      return true;
    }
    // passer de la lecture à l'écriture sans perdre la ligne qu'on lisait
    var LIGNE = 'p,li,h1,h2,h3,h4,td,figure,summary';
    function debut(n) { return n.textContent.replace(/\s+/g, ' ').trim().slice(0, 60); }
    function pareilles(s, mots) { return [].filter.call(s.querySelectorAll(LIGNE), function (x) { return x.getClientRects().length && debut(x) === mots; }); }
    // la mise en page de lecture refait et replie des lignes : on garde celles de l'écran, par leur partie et leurs premiers mots
    function surPlace(f) {
      var vues = [], sec = null, vu = null;
      for (var y = 24; document.elementFromPoint && y < window.innerHeight; y += 40) {
        var e = document.elementFromPoint(Math.round(window.innerWidth / 2), y);
        e = e && e.closest(LIGNE);
        var s = e && area.contains(e) && secOf(e), mots = e && debut(e);
        if (!s || mots.length < 25 || vues.some(function (v) { return v.n === e; })) continue;
        vues.push({ n: e, id: s.id, mots: mots, rang: pareilles(s, mots).indexOf(e), haut: e.getBoundingClientRect().top });
      }
      if (byId(lu)) sec = { n: byId(lu), id: lu, haut: byId(lu).getBoundingClientRect().top };
      f();
      if (vues.length || sec) tenir(function () {
        if (vu && vu.n.isConnected && vu.n.getClientRects().length) return vu;
        for (var i = 0; i < vues.length; i += 1) {
          var v = vues[i], s = document.getElementById(v.id), p = s ? pareilles(s, v.mots) : [];
          if (p.length) return (vu = { n: p[v.rang] || p[0], haut: v.haut });
        }
        return sec && { n: document.getElementById(sec.id), haut: sec.haut };
      });
    }
    // la page se met en place en plusieurs fois (images, mise en page de lecture) : la ligne tient jusqu'à ce que la hauteur
    // ne bouge plus depuis une seconde, sauf si la personne défile. Un appareil lent met parfois plus d'une seconde par image.
    var tenu = 0;
    function tenir(ligne) {
      var debutH = Date.now(), fin = debutH + 1000, moi = ++tenu, tours = 0, hauteur = 0;
      (function pas() {
        if (moi !== tenu) return;
        var h = document.documentElement.scrollHeight;
        if (h !== hauteur && Date.now() < debutH + 8000) { hauteur = h; fin = Date.now() + 1000; }
        if (++tours > 20 && Date.now() > fin) return;
        var l = ligne(), n = l && l.n;
        var ecart = n && n.getClientRects().length ? n.getBoundingClientRect().top - l.haut : 0;
        if (Math.abs(ecart) > 2) window.scrollBy({ top: ecart, behavior: 'instant' });
        requestAnimationFrame(pas);
      })();
    }
    function tenirPartie(id) { tenir(function () { return { n: document.getElementById(id), haut: 14 }; }); }
    function revenir() {
      state.preview = 0;
      if (READER) { state.head = null; return natif.loadVersion(0, true).then(function () { startReader(); return true; }); }
      return startEditor();
    }
    var GESTES = {
      etat: function () { dernier = ''; dire(); luY = -1; suivre(); return true; },
      aller: function (m) {
        if (!m.id) { window.scrollTo({ top: 0, behavior: m.vite ? 'instant' : 'smooth' }); return true; }
        var n = document.getElementById(m.id);
        if (!n || !area.contains(n)) return refus('absent');
        for (var d = n.parentElement; d && d !== area; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true;
        if (n.tagName === 'DETAILS') n.open = true;
        repere = m.id; repereT = Date.now() + (m.vite ? 200 : 4000); lu = '';
        window.scrollTo({ top: Math.max(0, n.getBoundingClientRect().top + window.scrollY - 14), behavior: m.vite ? 'instant' : 'smooth' });
        if (m.vite) tenirPartie(m.id);
        suivre();
        return true;
      },
      edition: function (m) {
        if (!doc.on) return refus(D.reading);
        surPlace(function () { setReading(!m.on); });
        return m.on ? true : Promise.resolve(doc.saving || true);
      },
      enregistrer: function () { return save(true); },
      annuler: function () { undo(); return true; },
      retablir: function () { redo(); return true; },
      gras: function () { return bouton('bold'); },
      italique: function () { return bouton('italic'); },
      liste: function () { return bouton('list'); },
      titre: function () { return bouton('heading'); },
      // avant d'ouvrir un champ dans l'app : la place du curseur, gardée ici
      retenir: function () {
        var s = window.getSelection(), n = caretEl(), a = n && n.closest ? n.closest('a[href]') : null;
        garde = s && s.rangeCount && secOf(n) ? s.getRangeAt(0).cloneRange() : null;
        return { curseur: !!garde, texte: !!garde && !garde.collapsed, lien: a && secOf(a) ? a.getAttribute('href') : '' };
      },
      lien: function (m) {
        reprendre();
        var sec = secOf(caretEl()), n = caretEl(), a = n && n.closest ? n.closest('a[href]') : null;
        if (!sec) return refus(D.where);
        if (!/^(https?:\/\/|#)/i.test(m.url || '')) return refus('url');
        if (a && secOf(a)) { change([sec.id], function () { a.setAttribute('href', m.url); }); return true; }
        if (window.getSelection().isCollapsed) return refus('selection');
        change([sec.id], function () { document.execCommand('createLink', false, m.url); });
        return true;
      },
      note: function () { reprendre(); var sec = partie(); if (!sec) return refus(D.where); insertNote(sec); return true; },
      image: function (m) {
        reprendre();
        var sec = partie();
        if (!sec) return refus(D.where);
        var at = { after: anchorBlock(sec) };
        if (m.fichiers) return addImages(m.fichiers, sec, at) ? true : refus(D.notImage);
        if (!/^https:\/\/\S+$/i.test(m.url || '')) return refus(D.notImage);
        return loadImage(m.url).then(function (img) { selectMedia(mediaOf(insertImage(sec, at, m.url, img.naturalWidth, img.naturalHeight))); return true; },
          function () { throw new Error(D.notImage); });
      },
      video: function (m) {
        reprendre();
        var sec = partie(), v = videoOf(m.url);
        if (!sec) return refus(D.where);
        if (!v) return refus(D.videoBad);
        insertVideo(sec, { after: anchorBlock(sec) }, v).scrollIntoView({ block: 'center', behavior: 'smooth' });
        return true;
      },
      pdf: function (m) { if (inPdf(m.id) !== !!m.on) toggleSectionPdf(m.id); return true; },
      deplacer: function (m) { moveSection(m.id, m.vers); return true; },
      renommer: function (m) { renameSection(m.id); return true; },
      ajouter: function (m) { addSection(m.apres || null); return true; },
      // la confirmation est demandée par l'app
      supprimer: function (m) {
        var sec = byId(m.id);
        if (!sec) return refus('absent');
        var t = titleOf(sec);
        change([], function () { sec.parentNode.removeChild(sec); });
        toast(D.deleted(t), [{ label: D.undoBtn, run: undo }]);
        return true;
      },
      // une version d'avant : lue seulement, tant qu'on ne la restaure pas
      version: function (m) {
        return Promise.resolve(doc.on ? save(true) : true).then(function (ok) {
          if (ok === false) throw new Error(T.error + (erreur || ''));
          return loadVersion(m.n, false);
        }).then(function (c) {
          if (!c) { if (state.role && !READER) startEditor(); throw new Error('version'); }
          state.preview = m.n;
          composeReading();
          dire();
          return true;
        });
      },
      derniere: revenir,
      restaurer: function (m) {
        return api('/restore', 'POST', { base: state.head ? state.head.n : 0, n: m.n }).then(function (j) {
          if (j.ok) { state.head = j; return Promise.resolve(revenir()).then(function () { toast(T.restored(j.n)); return true; }); }
          if (j.status === 409 && j.head) return Promise.resolve(revenir()).then(function () { throw new Error(T.conflict(shortWho(j.head.by))); });
          throw new Error(T.error + (j.detail || j.error || j.status));
        });
      },
      modele: function (m) { if (m.quoi === 'appliquer') openApplyTemplate(); else openSaveTemplate(); return true; },
      'avis-relire': function () { refreshHumanReview(); return true; },
      imprimer: function () { printPack(); return true; },
      'avis-action': function (m) { var f = (avisRuns[m.avis] || [])[m.i]; avisRuns = {}; if (f) f(); return !!f; }
    };
    window.addEventListener('message', function (e) {
      var m = e.data;
      if (e.source !== window.parent || e.origin !== origine || !m || m.type !== 'proplace:memo:commande') return;
      var geste = Object.prototype.hasOwnProperty.call(GESTES, m.geste) ? GESTES[m.geste] : null;
      new Promise(function (ok) { ok(geste ? geste(m.valeur || {}) : refus('inconnu')); }).then(function (r) {
        poster('reponse', { id: m.id, ok: r !== false, detail: r && typeof r === 'object' ? r : '' });
      }, function (x) { poster('reponse', { id: m.id, ok: false, detail: String((x && x.message) || x) }); }).then(dire);
    });

    // Échap et le geste « Ouvrir dans mon cockpit » : on y est déjà, c'est l'app qui répond
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (doc.menu || doc.cropping || doc.sel || document.querySelector('.ppme-dlg-back, .ppme-lightbox, dialog[open], .ppj-shell[open], .ppj-shell.open')) return;
      poster('echap', {});
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('.ppme-gesture a');
      if (a) { e.preventDefault(); poster('demande', { quoi: 'geste' }); }
    }, true);
    var prevu = 0;
    window.addEventListener('scroll', function () {
      if (prevu) return;
      prevu = setTimeout(function () { prevu = 0; suivre(); }, 60);
    }, { passive: true });
    // une partie demandée reste la partie lue jusqu'à l'arrêt du défilement, ou un geste de la personne
    ['scrollend', 'wheel', 'touchmove', 'keydown'].forEach(function (t) {
      window.addEventListener(t, function () {
        if (t !== 'scrollend') tenu++;
        var id = Date.now() < repereT ? repere : '';
        if (!repere) return;
        repere = '';
        // des images arrivées en route ont décalé la partie : on finit dessus
        if (t === 'scrollend' && id) tenirPartie(id);
        suivre();
      }, { passive: true });
    });
    // on quitte la page pour l'app : ce qui est écrit s'enregistre tout de suite
    window.addEventListener('blur', function () { if (doc.on && !doc.reading && !doc.cropping) save(); });
    window.addEventListener('pagehide', function () { if (doc.on && !doc.reading) save(true); });

    document.documentElement.classList.add('ppme-coque');
    var css = el('style', { id: 'ppme-coque-css' });
    css.textContent = [
      '.ppme-coque .ppme-dbar,.ppme-coque .ppme-railpop,.ppme-coque .ppme-lang-float{display:none!important}',
      '.ppme-coque{scrollbar-width:thin;scrollbar-color:#C9DDD0 transparent}',
      'html.ppme-coque body .content-area{max-width:1400px!important;margin:0 auto!important;padding:26px 34px 72px!important}',
      '@media (max-width:1000px){html.ppme-coque body .content-area{padding:22px 26px 72px!important}}',
      '@media (max-width:700px){html.ppme-coque body .content-area{padding:22px 24px 72px!important}}',
      '@media (max-width:420px){html.ppme-coque body .content-area{padding:14px 16px 72px!important}}',
      // une frappe retire et remet des blocs : l'ancrage du navigateur faisait alors sauter la page de plusieurs écrans
      '.ppme-coque-ecrit,.ppme-coque-ecrit body{overflow-anchor:none}',
      // l’app dessine le cadre blanc autour ; les cartes du mémo gardent le leur
      'html.ppme-coque body{background:#FFFFFF!important}'
    ].join('\n');
    document.head.appendChild(css);
    doc.reading = true;                    // on lit d'abord : « Modifier » ouvre l'édition
    dire();
  }
  if (COQUE) monterCoque();
  injectEmbedCss();
  injectContentCss();
  if (!editorial) restoreBrand();          // 17/10 — la marque du fonds dès l'affichage (puis confirmée par /head)
  if (editorial) {
    document.body.classList.add('ppme-editorial');
    startReader();
    // Presentation-only controls and explicit actions. Never start a memo
    // transport, access check, edit session or background poll for an editorial.
    area.addEventListener('click', function (e) {
      var target = e.target.closest && e.target.closest('.tb-eval, button.op-eval');
      if (target) {
        e.preventDefault();
        var name = target.getAttribute('data-name') || target.getAttribute('data-c') || '';
        if (name && window.parent !== window) window.parent.postMessage({ type: 'proplace:editorial:evaluate', name: name, day: editorial.day }, editorial.parentOrigin || 'https://proplace.co');
        return;
      }
      var image = e.target.closest && e.target.closest('img');
      if (image) { e.preventDefault(); zoomImage(image); }
    });
    return;
  } else if (READER) {
    // 03/11 — lu dans une autre langue : la barre tout de suite, la traduction arrive ensuite
    if (LANGVIEW) { startReader(); mountLangSwitch(); }
    // 13/11 — lu dans une autre langue (?lang=), le 2-pager et « Discuter » s'ouvrent aussi depuis l'adresse
    refreshReader(true).then(checkAccess).then(function () { mountLangSwitch(); conformLegacy(); openAskedPager(); });
    setInterval(function () { refreshReader(false); }, 30000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) refreshReader(false); });
  } else syncLatest().then(checkAccess).then(function (member) {
    if (!member) { startGuest(); brandReader(); conformLegacy(); }
    mountLangSwitch();
    openAsked('deck', openDeck);
    openAsked('pdf', askPdf);
    openAskedPager();
  });
  if (!editorial) mountLangSwitch();
  /* Une fenêtre demandée par l'adresse, une fois l'accès connu (et la marque du fonds) ; le paramètre
   * quitte l'adresse, rien ne part sans le clic de la fenêtre. Jamais dans le cockpit ni pour un édito.
   * 27/10 — ?deck=1 : « Slidedeck (PDF) » du mail de fin de mémo, la synthèse en deck.
   * 11/11 — ?pdf=1 : « Mémo rédigé (PDF) » du même mail, la fenêtre du PDF.
   * 13/11 — ?pager=1 : « 📑 2-pager (PDF) » des mails (fin de mémo, daily, weekly), la fenêtre du 2-pager ;
   *         ?discuter=1 : le bouton et le QR code du 2-pager, la fenêtre jaune « Discuter avec Alexandre ». */
  function openAsked(param, run) {
    if (EMBED || editorial || !new RegExp('[?&]' + param + '=1(&|$)').test(location.search)) return;
    try {
      var u = new URL(location.href);
      u.searchParams.delete(param);
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (_) { /* adresse laissée telle quelle */ }
    injectCss();
    run();
  }
  // les deux entrées du 2-pager ; « Discuter » en dernier : demandées ensemble, la fenêtre humaine reste au-dessus
  function openAskedPager() {
    openAsked('pager', openPager);
    openAsked('discuter', openDiscuss);
  }
  /* 27/11 (Antoine) — « Synthèse → » des mails Daily et Weekly : ?view=synthese ouvre le 2-pager rédigé
   * automatiquement après le mémo (memo-edits auto_pager), en surimpression pleine hauteur : les pages en
   * image, l'une sous l'autre (un PDF intégré n'affiche que sa première page sur iPhone ; une image
   * s'affiche partout, sans bibliothèque). Barre fixe : la société, « Télécharger PDF », « Fermer / Voir
   * le mémo complet ✕ ». ✕, Échap ou un clic hors des pages ferment ; l'adresse perd ?view=synthese sans
   * rechargement et le mémo complet est déjà là, dessous. Un bouton discret la rouvre ensuite. Rien si le
   * 2-pager n'est pas prêt (le mémo reste tel quel) ; jamais dans le cockpit ni pour un édito.
   * 25/12 (Antoine) — l'équipe d'un fonds passé à l'app y arrive directement, languette ouverte : synAppHref. */
  var SYN = null, SYN_UI = null;
  var SYN_BASE = API.slice(0, API.indexOf('/memos/'));
  var SYN_T = en
    ? { close: 'Close / See the full memo', closeShort: 'Full memo', dl: 'Download PDF', reopen: 'Memo summary',
        preparing: 'Opening the memo summary', failed: 'The memo summary could not be displayed: ', open: 'open the PDF',
        label: 'Memo summary', notReady: 'The summary of this memo is being prepared: it will open here by itself in about a minute.',
        seeMemo: 'See the full memo', preview: 'preview, not validated yet' }
    : { close: 'Fermer / Voir le mémo complet', closeShort: 'Mémo complet', dl: 'Télécharger PDF', reopen: 'Résumé du mémo',
        preparing: 'Ouverture du résumé du mémo', failed: 'Le résumé du mémo ne s’affiche pas : ', open: 'ouvrir le PDF',
        label: 'Résumé du mémo', notReady: 'Le résumé de ce mémo est en préparation : il s’ouvrira ici tout seul dans une minute environ.',
        seeMemo: 'Voir le mémo complet', preview: 'aperçu, pas encore validé' };
  function synDropParam() {
    try {
      var u = new URL(location.href);
      if (!u.searchParams.has('view')) return;
      ['view', 'app', 'sel'].forEach(function (k) { u.searchParams.delete(k); });
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (_) { /* adresse laissée telle quelle */ }
  }
  /* 25/12 — les mails d'un fonds abonné réglé sur l'app ajoutent &app=<fonds>&sel=<société> (stan_proxy,
   * _synthese_href). Son équipe, connue de ce navigateur (cookie .proplace.co : un compte de CE fonds, ou l'équipe
   * Proplace), y va : même page /open/ que les autres liens de ces mails. Sans compte, prospect, LP ou
   * compte d'un autre fonds : cette page, comme avant. L'hôte et le chemin sont écrits ici ; du lien ne viennent que le
   * fonds (lettres, chiffres, tirets) et le nom de la société, encodé. '' = rester ici. */
  function synAppHref() {
    try {
      var q = new URLSearchParams(location.search), slug = q.get('app') || '';
      var name = (q.get('sel') || '').replace(/\s+/g, ' ').trim().slice(0, 180);
      if (!name || slug.length > 48 || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return '';
      var mail = accountEmail().trim().toLowerCase();
      if (!mail || (!/@proplace\.(co|tech)$/.test(mail) && accountFund() !== slug)) return '';
      return 'https://proplace.co/cibles/' + slug + '/open/?sel=' + encodeURIComponent(name) + '&vue=synthese';
    } catch (_) { return ''; }
  }
  function synCss() {
    if (document.getElementById('ppsyn-css')) return;
    var css = el('style', { id: 'ppsyn-css' });
    css.textContent = [
      '.ppsyn{position:fixed;inset:0;z-index:2147483000;background:rgba(15,30,23,.82);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;animation:ppsynIn .18s ease-out}',
      '@keyframes ppsynIn{from{opacity:0}to{opacity:1}}',
      '.ppsyn-bar{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;padding:10px 16px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:rgba(17,39,29,.96);color:#fff;box-shadow:0 1px 0 rgba(255,255,255,.06),0 8px 24px rgba(0,0,0,.25)}',
      '.ppsyn-name{flex:1 1 auto;min-width:0;font-weight:700;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.ppsyn-name small{font-weight:600;color:#9CAFA6;font-size:11.5px;margin-left:8px;letter-spacing:.06em;text-transform:uppercase}',
      '.ppsyn-btn{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px;border-radius:9px;border:1px solid rgba(255,255,255,.24);background:transparent;color:#fff;font:600 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap;transition:background .15s}',
      '.ppsyn-btn:hover{background:rgba(255,255,255,.1)}.ppsyn-btn[aria-disabled="true"]{opacity:.4;pointer-events:none}',
      '.ppsyn-x{background:linear-gradient(180deg,#fff,#E9EFEC);color:#11271D;border-color:#fff}.ppsyn-x:hover{background:#F3F6F5}',
      // la barre de chargement : dégradé, pourcentage réel des pages reçues
      '.ppsyn-prog{position:absolute;left:0;right:0;bottom:-3px;height:3px;background:rgba(255,255,255,.08);overflow:hidden;transition:opacity .4s}',
      // 27/11 soir (Antoine) — la barre au vert Proplace, comme le bouton 2-pager du mémo et le mail
      '.ppsyn-fill{height:100%;width:6%;background:linear-gradient(90deg,#6EE7A8,#1DB862,#177A55,#177A55);border-radius:0 3px 3px 0;box-shadow:0 0 12px rgba(23,122,85,.75);transition:width .25s ease-out}',
      '.ppsyn-prog.ind .ppsyn-fill{width:35%;animation:ppsynInd 1.1s ease-in-out infinite}',
      '@keyframes ppsynInd{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}',
      '.ppsyn-prog.done{opacity:0}',
      '.ppsyn-pages{display:flex;flex-direction:column;align-items:center;gap:18px;padding:24px 16px 56px;padding-bottom:calc(56px + env(safe-area-inset-bottom,0px))}',
      '.ppsyn-sheet{position:relative;width:100%;max-width:860px;aspect-ratio:1/1.4142;border-radius:4px;background:#fff;box-shadow:0 14px 40px rgba(0,0,0,.38);overflow:hidden}',
      '.ppsyn-sheet img{display:block;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .35s}',
      '.ppsyn-sheet.on img{opacity:1}',
      // la page fantôme : des lignes qui scintillent tant que l'image n'est pas là
      '.ppsyn-ghost{position:absolute;inset:0;padding:7% 7%;display:flex;flex-direction:column;gap:2.2%}',
      '.ppsyn-ghost i{display:block;height:2.2%;border-radius:4px;background:linear-gradient(90deg,#EEF3F1 0%,#F8FBFA 40%,#EEF3F1 80%);background-size:300% 100%;animation:ppsynShim 1.3s linear infinite}',
      '.ppsyn-ghost i.h{height:5%;width:55%}.ppsyn-ghost i.s{width:70%}.ppsyn-ghost i.b{height:16%}',
      '@keyframes ppsynShim{0%{background-position:100% 0}100%{background-position:-50% 0}}',
      '.ppsyn-sheet.on .ppsyn-ghost{display:none}',
      '.ppsyn-pct{position:absolute;left:0;right:0;bottom:7%;text-align:center;color:#6B8076;font:600 13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.02em}',
      '.ppsyn-msg{max-width:520px;margin:12vh auto 0;padding:22px 24px;border-radius:14px;background:#fff;color:#375145;font-size:14.5px;line-height:1.5;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.35)}',
      '.ppsyn-msg a,.ppsyn-msg button{display:inline-block;margin-top:14px;padding:10px 18px;border-radius:10px;border:0;background:linear-gradient(135deg,#1DB862,#177A55 55%,#177A55);color:#fff;font:700 13px/1 system-ui,-apple-system,"Segoe UI",sans-serif;text-decoration:none;cursor:pointer}',
      '.ppsyn-open{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:950;display:inline-flex;align-items:center;gap:7px;padding:10px 16px;border-radius:999px;border:0;background:linear-gradient(135deg,#1DB862,#177A55 55%,#177A55);color:#fff;font:700 12.5px/1 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 8px 22px rgba(23,122,85,.35);cursor:pointer;opacity:.95}',
      '.ppsyn-open:hover{opacity:1}',
      '@media (max-width:560px){.ppsyn-bar{gap:6px;padding-left:10px;padding-right:10px}.ppsyn-btn{padding:0 10px;font-size:12px}.ppsyn-name small{display:none}.ppsyn-pages{padding:12px 8px 40px;gap:10px}.ppsyn-xl{display:none}}',
      '@media (min-width:561px){.ppsyn-xs{display:none}}',
      '@media print{.ppsyn,.ppsyn-open{display:none!important}}'
    ].join('\n');
    document.head.appendChild(css);
  }
  function synClose() {
    var o = document.getElementById('ppsyn');
    if (o) {
      document.documentElement.style.overflow = o.getAttribute('data-ov') || '';
      if (o.parentNode) o.parentNode.removeChild(o);
    }
    if (SYN_UI && SYN_UI.near) SYN_UI.near.disconnect();
    SYN_UI = null;
    document.removeEventListener('keydown', synKey, true);
    synDropParam();
  }
  function synKey(e) { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); synClose(); } }
  function synWidth() {
    var target = Math.min(window.innerWidth || 860, 860) * (window.devicePixelRatio || 1);
    return target <= 1200 ? 1000 : 1600;
  }
  function synSheet() {
    var sheet = el('div', { 'class': 'ppsyn-sheet' });
    var ghost = el('div', { 'class': 'ppsyn-ghost', 'aria-hidden': 'true' });
    ['h', 's', '', '', 'b', '', 's', '', 'b', '', 's'].forEach(function (c) { ghost.appendChild(el('i', c ? { 'class': c } : {})); });
    sheet.appendChild(ghost);
    return sheet;
  }
  // la surimpression s'ouvre tout de suite, avant même que l'état du 2-pager soit connu : page fantôme + barre
  function synShell() {
    if (SYN_UI) return SYN_UI;
    synCss();
    var o = el('div', { id: 'ppsyn', 'class': 'ppsyn', role: 'dialog', 'aria-modal': 'true', 'aria-label': SYN_T.label });
    o.setAttribute('data-ov', document.documentElement.style.overflow || '');
    var bar = el('div', { 'class': 'ppsyn-bar' });
    var name = el('div', { 'class': 'ppsyn-name' });
    var nameText = document.createTextNode(String((SYN && SYN.company) || ctx.name || ''));
    name.appendChild(nameText);
    var tag = el('small'); tag.textContent = SYN_T.label; name.appendChild(tag);
    var dl = el('a', { 'class': 'ppsyn-btn', href: '#', rel: 'noopener', 'aria-disabled': 'true' });
    dl.textContent = SYN_T.dl;
    var x = el('button', { 'class': 'ppsyn-btn ppsyn-x', type: 'button', 'aria-label': SYN_T.close });
    var xl = el('span', { 'class': 'ppsyn-xl' }); xl.textContent = SYN_T.close + ' ✕';
    var xs = el('span', { 'class': 'ppsyn-xs' }); xs.textContent = SYN_T.closeShort + ' ✕';
    x.appendChild(xl); x.appendChild(xs);
    x.addEventListener('click', synClose);
    var prog = el('div', { 'class': 'ppsyn-prog ind', role: 'progressbar', 'aria-label': SYN_T.preparing });
    var fill = el('div', { 'class': 'ppsyn-fill' }); prog.appendChild(fill);
    bar.appendChild(name); bar.appendChild(dl); bar.appendChild(x); bar.appendChild(prog);
    var pages = el('div', { 'class': 'ppsyn-pages' });
    var first = synSheet();
    var pct = el('div', { 'class': 'ppsyn-pct' }); pct.textContent = SYN_T.preparing + '…';
    first.appendChild(pct);
    pages.appendChild(first);
    o.appendChild(bar); o.appendChild(pages);
    // un clic hors des pages (le fond sombre, les marges) ferme ; jamais un clic sur une page ou la barre
    o.addEventListener('click', function (e) { if (e.target === o || e.target === pages) synClose(); });
    document.addEventListener('keydown', synKey, true);
    document.documentElement.style.overflow = 'hidden';
    document.body.appendChild(o);
    try { x.focus({ preventScroll: true }); } catch (_) { /* vieux navigateur */ }
    SYN_UI = { o: o, nameText: nameText, tag: tag, dl: dl, prog: prog, fill: fill, pages: pages, sheets: [first], pct: pct };
    return SYN_UI;
  }
  function synProgress(ui, ratio) {
    ui.prog.classList.remove('ind');
    var r = Math.max(0.06, Math.min(1, ratio || 0));
    ui.fill.style.width = Math.round(r * 100) + '%';
    ui.pct.textContent = SYN_T.preparing + ' · ' + Math.round(r * 100) + ' %';
    if (r >= 1) setTimeout(function () { ui.prog.classList.add('done'); }, 350);
  }
  // une page téléchargée octet par octet : la barre avance pour de vrai (Content-Length), image puis fondu
  function synFetch(url, onBytes) {
    return fetch(url, { credentials: 'omit', headers: PRIVE ? authHeaders({}) : {} }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var total = +(r.headers.get('Content-Length') || 0);
      if (!r.body || !r.body.getReader) return r.blob().then(function (b) { onBytes(b.size, b.size || 1); return b; });
      var reader = r.body.getReader(), got = 0, chunks = [];
      function pump() {
        return reader.read().then(function (step) {
          if (step.done) return new Blob(chunks, { type: 'image/jpeg' });
          chunks.push(step.value); got += step.value.length; onBytes(got, total);
          return pump();
        });
      }
      return pump();
    });
  }
  function synLoad(ui) {
    if (!SYN || ui.loading) return;
    ui.loading = true;
    ui.nameText.textContent = String(SYN.company || ctx.name || '');
    if (SYN.preview) ui.tag.textContent = SYN_T.label + ' · ' + SYN_T.preview;
    ui.dl.setAttribute('href', SYN_BASE + SYN.pdf + '&dl=1');
    ui.dl.removeAttribute('aria-disabled');
    var w = synWidth(), images = SYN.images || [], waiting = [], busy = false;
    images.forEach(function (_, i) {
      if (!ui.sheets[i]) { var s = synSheet(); ui.pages.appendChild(s); ui.sheets.push(s); }
    });
    // 25/12 — un 2-pager fait maintenant quatre ou cinq pages (~240 Ko chacune) : la première tout de suite,
    // les autres à l'approche de l'écran. 22/12 — une page après l'autre : demandées ensemble, la 2e réveillait une
    // autre machine (5 à 8 s de plus) ; à la suite, elle trouve le 2-pager déjà prêt. Une page lente ne bloque pas la
    // suivante plus de 8 s. Parmi celles qui attendent, la plus proche de l'écran passe d'abord.
    function away(i) { var r = ui.sheets[i].getBoundingClientRect(); return Math.max(r.top - (window.innerHeight || 0), -r.bottom, 0); }
    function next() {
      if (busy || !waiting.length || SYN_UI !== ui) return;
      waiting.sort(function (a, b) { return away(a) - away(b) || a - b; });
      busy = true;
      Promise.race([page(waiting.shift()), new Promise(function (ok) { setTimeout(ok, 8000); })])
        .then(function () { busy = false; next(); });
    }
    function ask(i) { waiting.push(i); next(); }
    function page(i) {
      var url = SYN_BASE + images[i] + '&w=' + w, sheet = ui.sheets[i];
      var img = el('img', { alt: SYN_T.label + ' · ' + (i + 1) });
      // la barre suit la première page, celle qu'on attend ; ~240 Ko tant que le serveur n'a pas dit sa taille
      function progress(ratio) { if (i === 0) synProgress(ui, ratio); }
      sheet.insertBefore(img, sheet.firstChild);
      img.addEventListener('load', function () { sheet.classList.add('on'); if (i === 0 && ui.pct.parentNode) ui.pct.parentNode.removeChild(ui.pct); });
      return synFetch(url, function (g, t) { progress(g / (t || 240000)); })
        .then(function (blob) {
          progress(1);
          // une page de navigateur qui refuse les blob: (politique de sécurité) : l'adresse directe, en cache
          img.addEventListener('error', function retry() { img.removeEventListener('error', retry); img.src = url; });
          img.src = URL.createObjectURL(blob);
        })
        .catch(function () {                   // sans progression, mais l'image quand même
          img.src = url;
          img.addEventListener('error', function () {
            var m = el('div', { 'class': 'ppsyn-msg' });
            m.appendChild(document.createTextNode(SYN_T.failed));
            var a = el('a', { href: SYN_BASE + SYN.pdf, target: '_blank', rel: 'noopener' }); a.textContent = SYN_T.open;
            m.appendChild(a);
            // la première page manque : le message à la place du document ; une autre : à sa place, les pages lues restent
            if (i === 0) { ui.pages.innerHTML = ''; ui.pages.appendChild(m); if (ui.near) ui.near.disconnect(); waiting = []; ui.prog.classList.add('done'); }
            else if (sheet.parentNode) sheet.parentNode.replaceChild(m, sheet);
          });
          progress(1);
        });
    }
    ask(0);
    if (typeof IntersectionObserver !== 'function') { for (var k = 1; k < images.length; k++) ask(k); return; }
    ui.near = new IntersectionObserver(function (seen) {
      seen.forEach(function (e) { if (e.isIntersecting) { ui.near.unobserve(e.target); ask(ui.sheets.indexOf(e.target)); } });
    }, { root: ui.o, rootMargin: '75% 0px' });
    for (var n = 1; n < images.length; n++) ui.near.observe(ui.sheets[n]);
  }
  function synNotReady(ui) {
    ui.prog.classList.add('done');
    ui.pages.innerHTML = '';
    var m = el('div', { 'class': 'ppsyn-msg' });
    m.appendChild(document.createTextNode(SYN_T.notReady));
    m.appendChild(el('br'));
    var b = el('button', { type: 'button' }); b.textContent = SYN_T.seeMemo; b.addEventListener('click', synClose);
    m.appendChild(b);
    ui.pages.appendChild(m);
  }
  function synOpen() { synLoad(synShell()); }
  function synReopenButton() {
    if (document.querySelector('.ppsyn-open')) return;
    synCss();
    var b = el('button', { 'class': 'ppsyn-open', type: 'button', title: SYN_T.reopen });
    b.textContent = SYN_T.reopen;
    b.addEventListener('click', synOpen);
    document.body.appendChild(b);
  }
  function mountSynthese() {
    if (EMBED || editorial || !record) return;
    var asked = /[?&]view=synthese(?:&|$)/.test(location.search);
    // rien ne part au chargement d'un mémo (règle du 13/11) : l'état du 2-pager n'est demandé que si l'adresse
    // l'ouvre (« 2-pager → » des mails) ; le bouton pour le rouvrir apparaît alors, et la barre du mémo garde
    // son « 📑 2-pager » pour tous les autres lecteurs
    if (!asked) return;
    synShell();                                  // tout de suite : la barre de chargement, pas une page muette
    var inApp = synAppHref();
    if (inApp) { location.replace(inApp); return; }   // sans entrée d'historique : Retour ramène au mail
    // 22/12 (Antoine) — tous les liens de mémo des mails ouvrent le 2-pager : en route, la page l'attend et
    // l'affiche dès qu'il est prêt ; sans 2-pager (ou en panne), elle montre le mémo tout de suite
    var tries = 0;
    function ask() {
      fetch(API + '/pager/latest', { credentials: 'omit', headers: PRIVE ? authHeaders({}) : {} })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) {
          if (j && j.ready && j.pdf && (j.images || []).length) {
            SYN = j;
            synReopenButton();
            if (!SYN_UI) return;                 // fermé entre-temps : le mémo est lu, le bouton suffit
            if (tries) { synClose(); synShell(); }
            synLoad(SYN_UI);
            return;
          }
          if (!j || (j.state !== 'running' && j.state !== 'retry')) { if (SYN_UI) synClose(); return; }
          if (!tries && SYN_UI) synNotReady(SYN_UI);
          tries += 1;
          if (tries < 60) setTimeout(ask, 6000);
        })
        .catch(function () { if (SYN_UI) synClose(); });
    }
    try { ask(); } catch (_) { if (SYN_UI) synClose(); }
  }
  mountSynthese();
  // 15/10 — dans l'onglet Mémo du cockpit, « Reprendre le mémo → » du bandeau d'aperçu se
  // confirme dans le cockpit même, sur la ligne de la société, au lieu d'ouvrir un second onglet.
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('.pp-preview-cta');
    var origin = a && cockpitOrigin();
    if (!origin) return;
    var action = 'resume';
    try { action = new URL(a.href).searchParams.get('memo_recovery') || 'resume'; } catch (_) { /* reprise par défaut */ }
    e.preventDefault(); e.stopPropagation();
    try { window.parent.postMessage({ type: 'proplace:memo:recovery', record: record, action: action }, origin); } catch (_) { /* fenêtre parente fermée */ }
  }, true);
  refreshHumanReview();
  window.addEventListener('focus', refreshHumanReview);
  window.addEventListener('proplace:member-session', refreshHumanReview);
  // connexion faite dans le panneau Stan (cookie posé) : l'édition s'ouvre au retour
  window.addEventListener('focus', checkAccess);
  window.addEventListener('proplace:member-session', checkAccess);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkAccess(); });
})();
