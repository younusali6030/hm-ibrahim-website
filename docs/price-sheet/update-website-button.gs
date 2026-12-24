/**
 * Adds a "Website" menu to the price sheet. Paste into Extensions > Apps Script of the Google Sheet.
 * The deploy address is a secret: it is kept in the script's own settings, never in a cell and never in this file.
 */
var TABS = ['Prices', 'Indore market rates'];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Website')
    .addItem('Update website', 'updateWebsite')
    .addSeparator()
    .addItem('Set up (one time)', 'setUp')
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
