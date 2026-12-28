/**
 * Adds a "Website" menu to the price sheet. Paste into Extensions > Apps Script of the Google Sheet.
 * The deploy address is a secret: it is kept in the script's own settings, never in a cell and never in this file.
 */
var TABS = ['Prices', 'Indore market rates'];
// How many days a checked price stays on the website. The same numbers as lib/prices.ts.
var PRODUCT_DAYS = 90;
var MARKET_DAYS = 45;
var DUE_DAYS = 14;
// These follow the date in the "Indore market rates" tab, not one of their own. The same list as lib/prices.ts.
var MARKET_GOODS = ['tmt-bars', 'chain-link-fencing', 'ms-perforated-sheet', 'gi-perforated-sheet'];
var MARKET_STATUS = 'Follows the Indore market rates tab';

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Website')
    .addItem('Update website', 'updateWebsite')
    .addSeparator()
    .addItem('I checked these prices today', 'markChecked')
    .addItem('Which prices need checking?', 'showDue')
    .addSeparator()
    .addItem('Set up (one time)', 'setUp')
    .addItem('Add date columns (one time)', 'addDateColumns')
    .addToUi();
}

function setUp() {
  var ui = SpreadsheetApp.getUi();
  var answer = ui.prompt('Set up', 'Paste the deploy hook address from Vercel:', ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  var url = answer.getResponseText().trim();
  if (url.indexOf('https://api.vercel.com/v1/integrations/deploy/') !== 0) {
    ui.alert('That is not a Vercel deploy hook address. Nothing was saved.');
    return;
  }
  PropertiesService.getScriptProperties().setProperty('DEPLOY_HOOK', url);
  ui.alert('Saved. You can now use Website > Update website.');
}

function updateWebsite() {
  var ui = SpreadsheetApp.getUi();
  var hook = PropertiesService.getScriptProperties().getProperty('DEPLOY_HOOK');
  if (!hook) {
    ui.alert('Not set up yet. Use Website > Set up (one time) first.');
    return;
  }
  SpreadsheetApp.flush();
  var problems = findProblems();
  if (problems.length) {
    ui.alert('Not sent. Please fix these first:\n\n' + problems.slice(0, 15).join('\n'));
    return;
  }
  if (ui.alert('Update website', 'Put these prices on the website now?', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var res = UrlFetchApp.fetch(hook, { method: 'post', muteHttpExceptions: true });
  var ok = res.getResponseCode() >= 200 && res.getResponseCode() < 300;
  ui.alert(ok ? 'Sent. The new prices should show on the website in a few minutes.' : 'The website did not accept the update (code ' + res.getResponseCode() + '). Nothing changed. Please try again.');
}

function findProblems() {
  var out = [];
  TABS.forEach(function (name) {
    var sheet = SpreadsheetApp.getActive().getSheetByName(name);
    if (!sheet) {
      out.push('The tab "' + name + '" is missing');
      return;
    }
    var rows = sheet.getDataRange().getDisplayValues();
    var check = rows[0].indexOf('Check');
    var label = name === 'Prices' ? 1 : 0;
    if (check === -1) {
      out.push(name + ': the Check column is missing');
      return;
    }
    rows.slice(1).forEach(function (row) {
      if (row.join('') && row[check].indexOf('OK') !== 0) out.push(row[label] + ': ' + (row[check] || 'the Check box is empty'));
    });
  });
  return out;
}

/** The number of a column by its heading, counted from 1. 0 when it is not there. */
function columnOf(sheet, heading) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0].indexOf(heading) + 1;
}

/** Adds "Checked on" and "Status" to a sheet made before they existed. Leaves every price alone and fills in no date. */
function addDateColumns() {
  TABS.forEach(function (name) {
    var sheet = SpreadsheetApp.getActive().getSheetByName(name);
    ['Checked on', 'Status'].forEach(function (heading) {
      if (columnOf(sheet, heading)) return;
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue(heading).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#1D262D');
    });
    var low = letter(columnOf(sheet, 'Low'));
    var day = letter(columnOf(sheet, 'Checked on'));
    var limit = name === 'Prices' ? PRODUCT_DAYS : MARKET_DAYS;
    var codes = sheet.getRange(2, columnOf(sheet, 'Code'), sheet.getLastRow() - 1, 1).getDisplayValues();
    codes.forEach(function (code, i) {
      if (!code[0]) return;
      var r = i + 2;
      if (name === 'Prices' && followsMarket(code[0])) {
        sheet.getRange(r, columnOf(sheet, 'Status')).setValue(MARKET_STATUS);
        return;
      }
      sheet.getRange(r, columnOf(sheet, 'Checked on')).setNumberFormat('d mmm yyyy').setBackground('#FFF6D6');
      sheet.getRange(r, columnOf(sheet, 'Status')).setFormula(statusFormula(low + r, day + r, limit));
    });
  });
  SpreadsheetApp.getUi().alert('Done. Select the prices you have checked, then use Website > I checked these prices today.');
}

/** "tmt-bars" and "tmt-bars#2" are both TMT bars. */
function followsMarket(code) {
  return MARKET_GOODS.indexOf(String(code).split('#')[0]) !== -1;
}

function letter(column) {
  return String.fromCharCode(64 + column);
}

function statusFormula(price, day, limit) {
  return '=IF(' + price + '="","No price",IF(' + day + '="","No date: check this price",IF(TODAY()-' + day + '>' + limit + ',"Too old: not on the website",IF(TODAY()-' + day + '>=' + (limit - DUE_DAYS) + ',"Check again soon","OK until "&TEXT(' + day + '+' + limit + ',"d mmm yyyy")))))';
}

/** Writes today's date, in India, next to the selected rows. Only the person who checked the prices can say so. */
function markChecked() {
  var ui = SpreadsheetApp.getUi();
  var sheet = SpreadsheetApp.getActiveSheet();
  var column = TABS.indexOf(sheet.getName()) === -1 ? 0 : columnOf(sheet, 'Checked on');
  if (!column) {
    ui.alert('Open the Prices tab first. If it has no "Checked on" column, use Website > Add date columns (one time).');
    return;
  }
  var label = sheet.getName() === 'Prices' ? 2 : 1;
  var low = columnOf(sheet, 'Low');
  var code = sheet.getName() === 'Prices' ? columnOf(sheet, 'Code') : 0;
  var rows = {};
  var market = [];
  sheet.getActiveRangeList().getRanges().forEach(function (range) {
    for (var r = Math.max(2, range.getRow()); r <= Math.min(range.getLastRow(), sheet.getLastRow()); r++) {
      if (sheet.isRowHiddenByFilter(r) || !sheet.getRange(r, low).getDisplayValue()) continue;
      if (code && followsMarket(sheet.getRange(r, code).getDisplayValue())) market.push(sheet.getRange(r, label).getDisplayValue());
      else rows[r] = sheet.getRange(r, label).getDisplayValue();
    }
  });
  var list = Object.keys(rows);
  if (market.length) ui.alert('Date these in the Indore market rates tab, not here. Nothing was written for them:\n\n' + market.join('\n'));
  if (!list.length) {
    if (!market.length) ui.alert('Select the rows of the prices you checked first.');
    return;
  }
  var today = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');
  var names = list.slice(0, 12).map(function (r) { return rows[r]; }).join('\n') + (list.length > 12 ? '\nand ' + (list.length - 12) + ' more' : '');
  if (ui.alert('Checked today, ' + today + '?', 'You checked these ' + list.length + ' prices today and they are right:\n\n' + names, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  list.forEach(function (r) { sheet.getRange(Number(r), column).setValue(today).setNumberFormat('d mmm yyyy'); });
  ui.alert('Saved. Now use Website > Update website.');
}

function showDue() {
  var out = [];
  TABS.forEach(function (name) {
    var sheet = SpreadsheetApp.getActive().getSheetByName(name);
    var status = columnOf(sheet, 'Status');
    if (!status) return;
    sheet.getDataRange().getDisplayValues().slice(1).forEach(function (row) {
      if (/^(No date|Too old|Check again)/.test(row[status - 1])) out.push(row[name === 'Prices' ? 1 : 0] + ': ' + row[status - 1]);
    });
  });
  SpreadsheetApp.getUi().alert(out.length ? out.length + ' to check:\n\n' + out.slice(0, 40).join('\n') + (out.length > 40 ? '\nand ' + (out.length - 40) + ' more' : '') : 'Every price has a date and none runs out within ' + DUE_DAYS + ' days.');
}
