// In Apps Script > Project Settings > Script properties, set SHEET_ID,
// WEBHOOK_SECRET, NOTIFY_EMAIL. Deploy as Web app: execute as owner;
// access Anyone so the Supabase function can call it. Keep the sheet private.
function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var out = function(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); };
  var lock = LockService.getScriptLock();
  try {
    var input = JSON.parse(e.postData.contents);
    var secret = props.getProperty("WEBHOOK_SECRET");
    if (!secret || input.secret !== secret || !input.application) return out({ok:false});
    var a = input.application;
    if (!/^[0-9a-f-]{36}$/i.test(a.id)) return out({ok:false});
    lock.waitLock(15000);
    var book=SpreadsheetApp.openById(props.getProperty("SHEET_ID"));
    var sheet=book.getSheetByName("Admissions") || book.insertSheet("Admissions");
    if(sheet.getLastRow()===0)sheet.appendRow(["Application ID","Time","Department","Program","Student","Guardian","Phone","Initial status","Email sent"]);
    var match=sheet.getRange(1,1,sheet.getLastRow(),1).createTextFinder(a.id).matchEntireCell(true).findNext();
    var safe=function(v){var s=String(v==null?"":v);return /^[=+\-@\t\r]/.test(s)?"'"+s:s;};
    if(!match){sheet.appendRow([a.id,a.created_at,safe(a.department_id),safe(a.program),safe(a.student_name),safe(a.guardian_name),"'"+safe(a.phone),safe(a.status),""]);match=sheet.getRange(sheet.getLastRow(),1);}
    var row=match.getRow();
    if(sheet.getRange(row,9).getValue()!=="yes"){
      var email=props.getProperty("NOTIFY_EMAIL");
      if(!email)return out({ok:false});
      MailApp.sendEmail(email,"Darul Huda: New admission application","New application: "+a.id+"\nDepartment: "+a.department_id+"\nReview securely in the admin panel.");
      sheet.getRange(row,9).setValue("yes");
    }
    return out({ok:true});
  } catch(err){return out({ok:false});}
  finally{if(lock.hasLock())lock.releaseLock();}
}
