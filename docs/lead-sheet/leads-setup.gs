/**
 * Adds an "HM Leads" menu to the enquiry sheet: follow-ups, manual entries, duplicates and reports.
 * Paste into Extensions > Apps Script of the ENQUIRY sheet, never the price sheet. How to use it:
 * docs/phase-2/LEAD-MANAGEMENT-GUIDE.md. The website works with or without this script.
 *
 * Nothing here deletes a row or changes an enquiry that is already there. Setup first makes a backup tab, then adds
 * columns to the right. The website finds its columns by their headings, so do not rename them.
 */

// The same headings, in the same order, as lib/quote-sheet.ts. tests/leadsSetup.test.mjs compares them.
var SHEET_HEADERS = ['date', 'time', 'name', 'phone number', 'email', 'customer type', 'product category', 'items/products needed', 'quantity', 'delivery', 'additional notes', 'reference', 'delivery location', 'needed by', 'product', 'landing page', 'traffic source', 'attachment'];
var LEAD_HEADERS = ['pin code', 'business name', 'language', 'channel', 'first channel', 'first landing page', 'utm source', 'utm medium', 'utm campaign', 'enquiry method', 'status'];
var SHOP_HEADERS = ['salesperson', 'next follow-up', 'quotation amount', 'order value', 'lost reason', 'remarks'];

var STATUSES = ['New enquiry', 'Contacted', 'Requirement confirmed', 'Qualified', 'Quotation sent', 'Negotiation', 'Follow-up required', 'Order confirmed', 'Lost', 'Invalid or spam'];
var CLOSED = ['Order confirmed', 'Lost', 'Invalid or spam'];
var QUALIFIED = ['Qualified', 'Quotation sent', 'Negotiation', 'Order confirmed'];
var METHODS = ['Website', 'WhatsApp', 'Phone call', 'Instagram', 'Walk-in', 'Other'];
var CUSTOMER_TYPES = ['Retail customer', 'Farmer', 'Contractor', 'Fabricator', 'Dealer', 'Wholesaler', 'Industrial buyer', 'Other'];
var CHANNELS = ['google_organic', 'google_business_profile', 'google_ads', 'other_search', 'instagram', 'facebook', 'whatsapp', 'direct', 'referral', 'campaign', 'unknown'];
// First guesses for the shop to change in the Lists tab. Setup never overwrites what is typed there.
var LOST_REASONS = ['Rate too high', 'Not in stock', 'Bought elsewhere', 'Too far or transport cost', 'No reply', 'Only checking the rate', 'Other'];
var DUPLICATE_DAYS = 30;
var DARK = '#1D262D';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('HM Leads')
    .addItem('Add an enquiry (WhatsApp, phone, walk-in)', 'showEntryForm')
    .addSeparator()
    .addItem('Follow-ups due', 'showDue')
    .addItem('Possible duplicates', 'showDuplicates')
    .addItem('Update the reports', 'updateReports')
    .addSeparator()
    .addItem('Set up this sheet (one time)', 'setUpLeads')
    .addItem('Make a practice sheet with made-up enquiries', 'makePractice')
    .addToUi();
}

/* ---------- the sheet ---------- */

/** The website always writes to the first tab. */
function leadTab(book) {
  return book.getSheets()[0];
}

function headersOf(sheet) {
  var width = sheet.getLastColumn();
  return width ? sheet.getRange(1, 1, 1, width).getDisplayValues()[0] : [];
}

/** Why this is not the enquiry sheet, or ''. */
function refusal(book) {
  if (book.getSheetByName('Prices') || book.getSheetByName('Indore market rates')) return 'This is the price sheet. Enquiries must stay in their own file, because they hold customers’ names and numbers.';
  var headers = headersOf(leadTab(book));
  if (!headers.length) return '';
  var missing = ['date', 'name', 'phone number', 'items/products needed'].filter(function (h) {
    return headers.indexOf(h) === -1;
  });
  return missing.length ? 'The first tab does not look like the enquiry list. Missing headings: ' + missing.join(', ') + '.' : '';
}

function setUpLeads() {
  var ui = SpreadsheetApp.getUi();
  var book = SpreadsheetApp.getActive();
  var no = refusal(book);
  if (no) return ui.alert('Nothing was changed. ' + no);
  if (ui.alert('Set up this sheet', 'This first copies the enquiries to a backup tab, then adds new columns on the right. No enquiry is changed or removed. Go on?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var done = prepare(book);
  ui.alert(done.added.length ? 'Done. Added: ' + done.added.join(', ') + '. The copy is in the tab "' + done.backup + '".' : 'Done. All the columns were already there.');
}

/** Safe to run again: it adds only what is missing. */
function prepare(book) {
  var sheet = leadTab(book);
  var headers = headersOf(sheet);
  var added = SHEET_HEADERS.concat(LEAD_HEADERS, SHOP_HEADERS).filter(function (h) {
    return headers.indexOf(h) === -1;
  });
  var backup = '';
  if (added.length && sheet.getLastRow() > 1) {
    backup = 'Backup ' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH.mm');
    sheet.copyTo(book).setName(backup);
  }
  if (added.length) {
    var first = headers.length + 1;
    var short = first + added.length - 1 - sheet.getMaxColumns();
    if (short > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), short);
    sheet.getRange(1, first, 1, added.length).setValues([added]);
  }
  makeLists(book);
  dress(sheet, book.getSheetByName('Lists'));
  return { added: added, backup: backup };
}

/** The Lists tab: the shop types its salespeople and reasons here, and the dropdowns follow. */
function makeLists(book) {
  if (book.getSheetByName('Lists')) return;
  var lists = book.insertSheet('Lists', book.getSheets().length);
  lists.getRange(1, 1, 1, 2).setValues([['Salespeople', 'Lost reasons']]).setFontWeight('bold');
  lists.getRange(2, 2, LOST_REASONS.length, 1).setValues(LOST_REASONS.map(function (r) { return [r]; }));
  lists.getRange(1, 4).setValue('Type the names of your salespeople in column A. The dropdowns in the enquiry list use these two columns.');
}

function dress(sheet, lists) {
  var headers = headersOf(sheet);
  var rows = Math.max(sheet.getMaxRows() - 1, 1);
  var col = function (h) { return headers.indexOf(h) + 1; };
  var below = function (h) { return sheet.getRange(2, col(h), rows, 1); };
  var pick = function (h, rule) {
    // A value outside the list gets a warning mark, never a refusal: an enquiry from the website must always go in.
    below(h).setDataValidation(rule.setAllowInvalid(true).build());
  };
  var fromList = function (list) { return SpreadsheetApp.newDataValidation().requireValueInList(list, true); };

  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setFontColor('#FFFFFF').setBackground(DARK);
  pick('status', fromList(STATUSES));
  pick('enquiry method', fromList(METHODS));
  pick('channel', fromList(CHANNELS));
  pick('salesperson', SpreadsheetApp.newDataValidation().requireValueInRange(lists.getRange('A2:A'), true));
  pick('lost reason', SpreadsheetApp.newDataValidation().requireValueInRange(lists.getRange('B2:B'), true));
  pick('next follow-up', SpreadsheetApp.newDataValidation().requireDate());
  below('next follow-up').setNumberFormat('d mmm yyyy');
  below('quotation amount').setNumberFormat('₹#,##0');
  below('order value').setNumberFormat('₹#,##0');

  var s = '$' + letters(col('status')) + '2';
  var due = '$' + letters(col('next follow-up')) + '2';
  var tel = letters(col('phone number'));
  var open = 'AND(' + CLOSED.map(function (c) { return s + '<>"' + c + '"'; }).join(',') + ')';
  var all = [sheet.getRange(2, 1, rows, headers.length)];
  var paint = function (formula, colour, where) {
    return SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula).setBackground(colour).setRanges(where || all).build();
  };
  var mine = [
    paint('=AND(ISNUMBER(' + due + '),' + due + '<TODAY(),' + open + ')', '#F9D3CD', [below('next follow-up'), below('name'), below('status')]),
    paint('=AND(ISNUMBER(' + due + '),' + due + '=TODAY(),' + open + ')', '#FFF0B8', [below('next follow-up'), below('name'), below('status')]),
    paint('=AND($' + tel + '2<>"",COUNTIF($' + tel + '$2:$' + tel + ',$' + tel + '2)>1)', '#E3E8F4', [below('phone number')]),
    paint('=' + s + '="Order confirmed"', '#D9EFD9', [below('status')]),
    paint('=OR(' + s + '="Lost",' + s + '="Invalid or spam")', '#E6E6E6', [below('status')]),
  ];
  // Running setup twice must not stack the same colours, and colours the shop made itself stay.
  var formulas = mine.map(ruleFormula);
  var kept = sheet.getConditionalFormatRules().filter(function (r) { return formulas.indexOf(ruleFormula(r)) === -1; });
  sheet.setConditionalFormatRules(kept.concat(mine));
  if (!sheet.getFilter()) sheet.getRange(1, 1, rows + 1, headers.length).createFilter();
}

function ruleFormula(rule) {
  var c = rule.getBooleanCondition();
  return c ? String(c.getCriteriaValues()[0]) : '';
}

/** 1 is A, 27 is AA. The enquiry list is wider than the alphabet. */
function letters(n) {
  var out = '';
  for (; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}

/** Every enquiry as an object, with the row it stands in. */
function readLeads(sheet) {
  var values = sheet.getDataRange().getValues();
  var headers = values[0];
  return values.slice(1).map(function (v, i) {
    var lead = { row: i + 2 };
    headers.forEach(function (h, c) { lead[h] = v[c]; });
    return lead;
  }).filter(function (l) { return l.name || l['phone number'] || l.reference; });
}

/* ---------- small rules, used by everything below ---------- */

/** The last ten digits: "+91 98…", "098…" and "98…" are the same customer. */
function samePhone(phone) {
  var d = String(phone).replace(/\D/g, '');
  return d.length < 8 ? '' : d.slice(-10);
}

function dayOf(v) {
  var d = v instanceof Date ? v : /^\d{4}-\d{2}-\d{2}/.test(String(v)) ? new Date(String(v).slice(0, 10) + 'T00:00:00+05:30') : null;
  return d && !isNaN(d.getTime()) ? Utilities.formatDate(d, 'Asia/Kolkata', 'yyyy-MM-dd') : '';
}

function daysBetween(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

function money(v) {
  var n = typeof v === 'number' ? v : parseFloat(String(v).replace(/[₹,\s]/g, ''));
  return isFinite(n) ? n : 0;
}

/** Text that begins with = + - or @ would run as a formula. The same rule as lib/safeCell.ts. */
function safeCell(value) {
  var s = String(value === null || value === undefined ? '' : value).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ');
  return /^[\s'"]*[=+\-@＝＋－＠]/.test(s) ? "'" + s : s;
}

/** Open enquiries whose follow-up day is today or gone, the oldest first. */
function dueLeads(leads, today) {
  return leads.filter(function (l) {
    var d = dayOf(l['next follow-up']);
    return d && d <= today && CLOSED.indexOf(l.status) === -1;
  }).sort(function (a, b) { return dayOf(a['next follow-up']) < dayOf(b['next follow-up']) ? -1 : 1; });
}

/** Pairs from the same phone within a month. A customer who comes back later is not a duplicate. */
function duplicates(leads) {
  var last = {};
  var out = [];
  leads.forEach(function (l) {
    var key = samePhone(l['phone number']);
    var day = dayOf(l.date);
    if (!key || !day || l.status === 'Invalid or spam') return;
    var before = last[key];
    if (before && Math.abs(daysBetween(dayOf(before.date), day)) <= DUPLICATE_DAYS) out.push([before, l]);
    last[key] = l;
  });
  return out;
}

function count(leads, key) {
  var groups = {};
  leads.forEach(function (l) {
    [].concat(key(l)).forEach(function (k) {
      k = k || 'Not filled in';
      var g = (groups[k] = groups[k] || { name: k, all: 0, qualified: 0, quoted: 0, orders: 0, quotation: 0, value: 0 });
      var quoted = money(l['quotation amount']);
      var order = l.status === 'Order confirmed';
      g.all += 1;
      g.qualified += quoted || QUALIFIED.indexOf(l.status) !== -1 ? 1 : 0;
      g.quoted += quoted || l.status === 'Quotation sent' ? 1 : 0;
      g.orders += order ? 1 : 0;
      g.quotation += quoted;
      g.value += order ? money(l['order value']) : 0;
    });
  });
  return Object.keys(groups).map(function (k) { return groups[k]; });
}

/** The Reports tab as rows. Only counts what the shop has typed: an empty column gives an empty report, not a guess. */
function buildReports(leads, today) {
  var real = leads.filter(function (l) { return l.status !== 'Invalid or spam'; });
  var share = function (a, b) { return b ? Math.round((a / b) * 1000) / 10 + '%' : ''; };
  var HEAD = ['Enquiries', 'Qualified', 'Quotations', 'Orders', 'Orders out of enquiries', 'Quotation amount', 'Order value'];
  var line = function (g) { return [g.name, g.all, g.qualified, g.quoted, g.orders, share(g.orders, g.all), g.quotation, g.value]; };
  var most = function (a, b) { return b.all - a.all || (a.name < b.name ? -1 : 1); };
  var out = [];
  var block = function (title, first, groups, sort) {
    out.push([title], [first].concat(HEAD));
    (groups.length ? groups.sort(sort || most).map(line) : [['Nothing yet']]).forEach(function (r) { out.push(r); });
    out.push([]);
  };
  out.push(['Enquiry reports', 'Updated ' + today], ['Rows marked "Invalid or spam" are left out: ' + (leads.length - real.length)], ['Qualified means the status is Qualified or later, or a quotation amount is filled in.'], []);
  block('All enquiries', '', count(real, function () { return 'Total'; }));
  block('By month', 'Month', count(real, function (l) { return dayOf(l.date).slice(0, 7); }), function (a, b) { return a.name < b.name ? 1 : -1; });
  block('By how they reached us', 'Method', count(real, function (l) { return l['enquiry method']; }));
  block('By source', 'Channel', count(real, function (l) { return l.channel; }));
  block('By product (an enquiry for two products counts in both)', 'Product', count(real, function (l) { return String(l.product || '').split(/\s*,\s*/).filter(Boolean).concat(l.product ? [] : ['']); }));
  block('By salesperson', 'Salesperson', count(real, function (l) { return l.salesperson; }));
  out.push(['By status'], ['Status', 'Enquiries']);
  STATUSES.concat(['']).forEach(function (s) {
    var n = leads.filter(function (l) { return (l.status || '') === s; }).length;
    if (n || s) out.push([s || 'Not filled in', n]);
  });
  out.push([], ['Why orders were lost'], ['Reason', 'Enquiries']);
  var lost = count(leads.filter(function (l) { return l.status === 'Lost'; }), function (l) { return l['lost reason']; }).sort(most);
  (lost.length ? lost.map(function (g) { return [g.name, g.all]; }) : [['Nothing yet']]).forEach(function (r) { out.push(r); });
  var due = dueLeads(leads, today);
  out.push([], ['Follow-ups due', due.length], []);
  return out.map(function (r) {
    r = r.map(safeReport);
    while (r.length < 8) r.push('');
    return r;
  });
}
function safeReport(v) {
  return typeof v === 'number' ? v : safeCell(v);
}

/* ---------- the menu ---------- */

function today() {
  return Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
}

function ready(book) {
  var h = headersOf(leadTab(book));
  if (h.indexOf('status') !== -1 && h.indexOf('next follow-up') !== -1) return true;
  SpreadsheetApp.getUi().alert('Use HM Leads > Set up this sheet (one time) first.');
  return false;
}

function showDue() {
  var book = SpreadsheetApp.getActive();
  if (!ready(book)) return;
  var due = dueLeads(readLeads(leadTab(book)), today());
  SpreadsheetApp.getUi().alert('Follow-ups due: ' + due.length, due.slice(0, 25).map(function (l) {
    return 'Row ' + l.row + ': ' + l.name + ', ' + dayOf(l['next follow-up']) + (l.salesperson ? ', ' + l.salesperson : '');
  }).join('\n') || 'Nothing is waiting.', SpreadsheetApp.getUi().ButtonSet.OK);
}

function showDuplicates() {
  var pairs = duplicates(readLeads(leadTab(SpreadsheetApp.getActive())));
  SpreadsheetApp.getUi().alert('Same phone within ' + DUPLICATE_DAYS + ' days: ' + pairs.length, pairs.slice(-25).map(function (p) {
    return 'Rows ' + p[0].row + ' and ' + p[1].row + ': ' + p[1].name;
  }).join('\n') || 'None found.', SpreadsheetApp.getUi().ButtonSet.OK);
}

function updateReports() {
  var book = SpreadsheetApp.getActive();
  if (!ready(book)) return;
  writeReports(book);
}

function writeReports(book) {
  var rows = buildReports(readLeads(leadTab(book)), today());
  var tab = book.getSheetByName('Reports') || book.insertSheet('Reports', book.getSheets().length);
  tab.clear();
  tab.getRange(1, 1, rows.length, 8).setValues(rows);
  tab.getRange(1, 7, rows.length, 2).setNumberFormat('₹#,##0');
  rows.forEach(function (r, i) {
    var title = r[0] && !r[1] && r[0] !== 'Nothing yet';
    if (title || r[1] === 'Enquiries' || i === 0) tab.getRange(i + 1, 1, 1, 8).setFontWeight('bold');
  });
  tab.setColumnWidth(1, 260);
}

/** An enquiry that did not come through the website's form. The shop types it: nothing is read from WhatsApp or calls. */
function showEntryForm() {
  var book = SpreadsheetApp.getActive();
  if (!ready(book)) return;
  var lists = book.getSheetByName('Lists');
  var people = lists && lists.getLastRow() > 1 ? lists.getRange(2, 1, lists.getLastRow() - 1, 1).getDisplayValues().map(function (r) { return r[0]; }).filter(String) : [];
  SpreadsheetApp.getUi().showModalDialog(HtmlService.createHtmlOutput(entryHtml(people)).setWidth(460).setHeight(640), 'Add an enquiry');
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; });
}

function entryHtml(people) {
  var options = function (list, blank) {
    return (blank ? '<option value="">' + blank + '</option>' : '') + list.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('');
  };
  var field = function (label, name, more) { return '<label>' + label + '<input name="' + name + '" ' + (more || '') + '></label>'; };
  return '<style>body{font:15px sans-serif;margin:0}label{display:block;margin:0 0 10px}input,select,textarea{display:block;box-sizing:border-box;width:100%;font:inherit;padding:8px;margin-top:3px}button{font:inherit;font-weight:bold;padding:10px 18px}#say{min-height:1.4em}</style>' +
    '<form id="f"><label>How they reached us<select name="method">' + options(METHODS.slice(1)) + '</select></label>' +
    field('Name', 'name', 'required maxlength="100"') + field('Phone', 'phone', 'required maxlength="40" inputmode="tel"') +
    '<label>What they need, with sizes<textarea name="items" rows="3" required maxlength="2000"></textarea></label>' +
    field('Quantity and unit', 'quantity', 'maxlength="200"') + field('City or place of delivery', 'city', 'maxlength="160"') + field('PIN code', 'pin', 'maxlength="6" inputmode="numeric"') +
    field('Business name', 'business', 'maxlength="120"') +
    '<label>Customer type<select name="type">' + options(CUSTOMER_TYPES, 'Not known') + '</select></label>' +
    '<label>Salesperson<select name="person">' + options(people, 'Not decided') + '</select></label>' +
    field('Next follow-up', 'followUp', 'type="date"') + field('Remarks', 'remarks', 'maxlength="1000"') +
    '<p id="say" role="status"></p><button>Save</button></form>' +
    '<script>var f=document.getElementById("f"),say=document.getElementById("say"),b=f.querySelector("button"),sure=false;' +
    'f.oninput=function(){sure=false;b.textContent="Save"};' +
    'f.onsubmit=function(e){e.preventDefault();b.disabled=true;say.textContent="Saving";' +
    'var d={sure:sure};new FormData(f).forEach(function(v,k){d[k]=v});' +
    'google.script.run.withSuccessHandler(function(r){b.disabled=false;say.textContent=r.message;' +
    'if(r.saved){f.reset();sure=false;b.textContent="Save"}else if(r.ask){sure=true;b.textContent="Save anyway"}})' +
    '.withFailureHandler(function(){b.disabled=false;say.textContent="Not saved. Please try again."}).saveEntry(d)}<\/script>';
}

function saveEntry(form) {
  var lock = LockService.getDocumentLock();
  lock.waitLock(20000);
  try {
    return addEntry(leadTab(SpreadsheetApp.getActive()), form, new Date());
  } finally {
    lock.releaseLock();
  }
}

function addEntry(sheet, form, now) {
  var text = function (k, max) { return String(form[k] || '').trim().slice(0, max); };
  var phone = samePhone(form.phone);
  if (text('name', 100).length < 2 || !phone || !text('items', 2000)) return { saved: false, message: 'Name, phone and what they need must be filled in.' };
  if (text('pin', 10) && !/^[1-9]\d{5}$/.test(text('pin', 10))) return { saved: false, message: 'A PIN code has six digits.' };
  var day = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyy-MM-dd');
  var twin = readLeads(sheet).filter(function (l) {
    var d = dayOf(l.date);
    return samePhone(l['phone number']) === phone && d && daysBetween(d, day) <= DUPLICATE_DAYS && l.status !== 'Invalid or spam';
  }).pop();
  if (twin && !form.sure) return { saved: false, ask: true, message: 'This number is already in row ' + twin.row + ' (' + twin.name + ', ' + dayOf(twin.date) + '). If it is a new requirement, press Save anyway.' };

  var abc = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  var tail = '';
  while (tail.length < 5) tail += abc.charAt(Math.floor(Math.random() * abc.length));
  // M for manual: a reference typed by the shop is never mistaken for one the website gave out.
  var reference = 'HM-' + day.slice(2).replace(/-/g, '') + '-M' + tail;
  var method = METHODS.indexOf(form.method) > 0 ? form.method : 'Other';
  var row = {
    'date': day,
    'time': Utilities.formatDate(now, 'Asia/Kolkata', 'HH:mm'),
    'name': text('name', 100),
    'phone number': "'" + text('phone', 40),
    'customer type': text('type', 40),
    'items/products needed': text('items', 2000),
    'quantity': text('quantity', 200),
    'delivery location': text('city', 160),
    'reference': reference,
    'pin code': text('pin', 6),
    'business name': text('business', 120),
    // Only what the method itself says. How a caller found the shop is not known unless they say so.
    'channel': { WhatsApp: 'whatsapp', Instagram: 'instagram' }[method] || 'unknown',
    'enquiry method': method,
    'status': 'New enquiry',
    'salesperson': text('person', 80),
    'next follow-up': /^\d{4}-\d{2}-\d{2}$/.test(text('followUp', 10)) ? text('followUp', 10) : '',
    'remarks': text('remarks', 1000),
  };
  sheet.appendRow(headersOf(sheet).map(function (h) { return h === 'phone number' ? row[h] : safeCell(row[h]); }));
  return { saved: true, message: 'Saved as ' + reference + '.' };
}

/* ---------- practice ---------- */

/** A separate file to learn on. The names are made up and the numbers cannot be dialled. */
function makePractice() {
  var book = SpreadsheetApp.create('HM Leads PRACTICE (made-up enquiries)');
  var sheet = leadTab(book);
  sheet.getRange(1, 1, 1, SHEET_HEADERS.length).setValues([SHEET_HEADERS]);
  prepare(book);
  book.getSheetByName('Lists').getRange(2, 1, 2, 1).setValues([['Salesperson A'], ['Salesperson B']]);
  practiceRows(headersOf(sheet), new Date()).forEach(function (r) { sheet.appendRow(r); });
  writeReports(book);
  SpreadsheetApp.getUi().alert('The practice sheet is ready:\n' + book.getUrl());
}

function practiceRows(headers, now) {
  var products = ['chain-link-fencing', 'tmt-bars', 'barbed-wire, gi-wire', 'ms-angles', 'binding-wire', ''];
  var sources = ['google_organic', 'direct', 'instagram', 'google_business_profile', 'whatsapp', 'unknown'];
  var day = function (n) { return Utilities.formatDate(new Date(now.getTime() + n * 86400000), 'Asia/Kolkata', 'yyyy-MM-dd'); };
  var out = [];
  for (var i = 0; i < 24; i++) {
    var status = STATUSES[i % STATUSES.length];
    var amount = QUALIFIED.indexOf(status) > 0 || status === 'Lost' ? 5000 + i * 750 : '';
    var row = {
      'date': day(i * 3 - 75), 'time': '11:' + (10 + i), 'name': 'Practice Customer ' + (i + 1),
      // The last row repeats the number before it, to show how a duplicate looks.
      'phone number': "'00000 000" + (10 + Math.min(i, 22)),
      'customer type': CUSTOMER_TYPES[i % CUSTOMER_TYPES.length], 'items/products needed': 'Practice item ' + (i + 1), 'quantity': (i + 1) * 5 + ' pieces',
      'reference': 'PRACTICE-' + (i + 1), 'delivery location': 'Practice town', 'product': products[i % products.length], 'channel': sources[i % sources.length],
      'enquiry method': METHODS[i % METHODS.length], 'status': status, 'salesperson': i % 3 ? 'Salesperson ' + (i % 2 ? 'A' : 'B') : '',
      'next follow-up': CLOSED.indexOf(status) === -1 ? day((i % 7) - 3) : '', 'quotation amount': amount,
      'order value': status === 'Order confirmed' ? amount : '', 'lost reason': status === 'Lost' ? LOST_REASONS[i % LOST_REASONS.length] : '',
    };
    out.push(headers.map(function (h) { return row[h] === undefined ? '' : row[h]; }));
  }
  return out;
}
