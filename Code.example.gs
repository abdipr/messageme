// ===================================================================================
// MessageMe - Google Apps Script Backend
// ===================================================================================
// INSTRUCTIONS:
// 1. Open your Google Sheet.
// 2. Go to Extensions > Apps Script.
// 3. Delete any existing code in the Code.gs file.
// 4. Paste this entire script into the editor.
// 5. IMPORTANT: If this is a new setup, replace 'YOUR_GOOGLE_SHEET_ID' below with your actual Sheet ID.
//    (Find it in your sheet's URL: https://docs.google.com/spreadsheets/d/THIS_IS_THE_ID/edit)
// 6. Click Deploy > New deployment.
// 7. Select Type: Web app.
// 8. In the dialog, set "Execute as": Me.
// 9. Set "Who has access": Anyone.
// 10. Click Deploy and authorize the script when prompted.
// 11. Copy the "Web app URL" and add it to your frontend project's .env file.  
// ===================================================================================

const SHEET_ID = 'THIS_IS_THE_ID'; // User's Sheet ID is preserved.

const ss = SpreadsheetApp.openById(SHEET_ID);
const messagesSheet = ss.getSheetByName('messages');
const settingsSheet = ss.getSheetByName('settings');

const MESSAGES_PER_PAGE = 10;

// ===================================================================================
// Main Handlers (doGet, doPost)
// ===================================================================================

/**
 * Handles GET requests.
 * Used for fetching public data like settings and public messages.
 */
function doGet(e) {
  try {
    const action = e.parameter.action;
    let data;

    switch (action) {
      case 'getSettings':
        data = getSettings();
        break;
      case 'getPublicMessages':
        const page = parseInt(e.parameter.page || '1', 10);
        data = getPublicMessages(page);
        break;
      default:
        throw new Error('Invalid GET action');
    }
    return createJsonResponse({ status: 'success', data: data });
  } catch (error) {
    return createJsonResponse({ status: 'error', message: error.message });
  }
}

/**
 * Handles POST requests.
 * Used for submitting new messages and all admin actions.
 */
function doPost(e) {
  try {
    const requestBody = JSON.parse(e.postData.contents);
    const action = requestBody.action;
    let data;

    // Password check for all admin actions
    if (isProtectedAction(action)) {
      if (!checkPassword(requestBody.password)) {
        throw new Error('Authentication failed: Invalid password');
      }
    }

    switch (action) {
      case 'addMessage':
        data = addMessage(requestBody.data);
        break;
      case 'login':
        data = { success: checkPassword(requestBody.password) };
        break;
      case 'getAllMessages':
        data = getAllMessages();
        break;
      case 'getStats':
        data = getStats();
        break;
      case 'updateMessage':
        data = updateMessage(requestBody.id, requestBody.updates);
        break;
      case 'updateSettings':
        data = updateSettings(requestBody.settings);
        break;
      default:
        throw new Error('Invalid POST action');
    }
    return createJsonResponse({ status: 'success', data: data });
  } catch (error) {
    return createJsonResponse({ status: 'error', message: error.message });
  }
}

// ===================================================================================
// Action Functions
// ===================================================================================

/**
 * Fetches all settings from the 'settings' sheet as a key-value object.
 */
function getSettings() {
  const range = settingsSheet.getDataRange();
  const values = range.getValues();
  const settings = {};
  // Skip header row (i=1)
  for (let i = 1; i < values.length; i++) {
    if (values[i][0]) { // Ensure key is not empty
      settings[values[i][0]] = values[i][1];
    }
  }
  return settings;
}

/**
 * Fetches a paginated list of public messages.
 */
function getPublicMessages(page = 1) {
  const allMessages = sheetDataToObjectArray(messagesSheet);
  const publicMessages = allMessages
    .filter(m => String(m.is_public).toLowerCase() === 'true')
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  const startIndex = (page - 1) * MESSAGES_PER_PAGE;
  const endIndex = startIndex + MESSAGES_PER_PAGE;

  return publicMessages.slice(startIndex, endIndex);
}

/**
 * Adds a new message to the 'messages' sheet.
 */
function addMessage(data) {
  const headers = getHeaders(messagesSheet);
  const newRow = headers.map(header => {
    if (header === 'id') return Utilities.getUuid();
    if (header === 'timestamp') return new Date().toISOString();
    if (header === 'is_read') return false;
    if (header === 'reply') return '';
    return data[header] !== undefined ? data[header] : '';
  });
  messagesSheet.appendRow(newRow);
  return { status: 'Message added' };
}

/**
 * Fetches all messages. (Admin only)
 */
function getAllMessages() {
  return sheetDataToObjectArray(messagesSheet);
}

/**
 * Calculates message statistics. (Admin only)
 */
function getStats() {
  const allMessages = sheetDataToObjectArray(messagesSheet);
  const total = allMessages.length;
  const publicCount = allMessages.filter(m => String(m.is_public).toLowerCase() === 'true').length;
  const unreadCount = allMessages.filter(m => String(m.is_read).toLowerCase() === 'false').length;
  return { total: total, public: publicCount, unread: unreadCount };
}

/**
 * Updates a specific message by its ID. (Admin only)
 */
function updateMessage(id, updates) {
  const headers = getHeaders(messagesSheet);
  const data = messagesSheet.getDataRange().getValues();
  const idColumnIndex = headers.indexOf('id');
  
  if (idColumnIndex === -1) throw new Error("'id' column not found.");
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][idColumnIndex] === id) {
      for (const key in updates) {
        const colIndex = headers.indexOf(key);
        if (colIndex !== -1) {
          messagesSheet.getRange(i + 1, colIndex + 1).setValue(updates[key]);
        }
      }
      return { status: 'Message updated' };
    }
  }
  throw new Error('Message ID not found');
}

/**
 * Updates settings in the 'settings' sheet. (Admin only)
 */
function updateSettings(newSettings) {
  const data = settingsSheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    const key = data[i][0];
    if (newSettings.hasOwnProperty(key)) {
      settingsSheet.getRange(i + 1, 2).setValue(newSettings[key]);
    }
  }
  return { status: 'Settings updated' };
}


// ===================================================================================
// Helper & Security Functions
// ===================================================================================

/**
 * Checks if the provided password matches the one in settings.
 */
function checkPassword(password) {
  if (!password) return false;
  const settings = getSettings();
  return settings.password === password;
}

/**
 * Determines if an action requires admin authentication.
 */
function isProtectedAction(action) {
  const protectedActions = ['getAllMessages', 'getStats', 'updateMessage', 'updateSettings'];
  return protectedActions.includes(action);
}

/**
 * Creates a JSON response.
 * NOTE: Google Apps Script Web Apps, when deployed with "Anyone" access,
 * handle CORS automatically. The .setHeader method is not valid on TextOutput.
 * Removing the invalid .setHeader calls fixes the script execution error.
 */
function createJsonResponse(responseObject) {
  return ContentService.createTextOutput(JSON.stringify(responseObject))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Gets the header row of a sheet.
 */
function getHeaders(sheet) {
  return sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
}

/**
 * Converts sheet data (2D array) into an array of objects.
 */
function sheetDataToObjectArray(sheet) {
  const data = sheet.getDataRange().getValues();
  const headers = data.shift();
  return data.map(row => {
    const obj = {};
    headers.forEach((header, index) => {
      // Normalize boolean values
      if (String(row[index]).toLowerCase() === 'true') {
        obj[header] = true;
      } else if (String(row[index]).toLowerCase() === 'false') {
        obj[header] = false;
      } else {
        obj[header] = row[index];
      }
    });
    return obj;
  });
}
