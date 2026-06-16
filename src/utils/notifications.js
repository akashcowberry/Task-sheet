/**
 * Notification helper utilities.
 * Handles:
 * 1. Web Notification API (Browser push alerts)
 * 2. WhatsApp Click-to-Chat prefilled link generator
 * 3. EmailJS REST API integration for serverless emails
 */

/**
 * Request notification permission from the user's browser
 */
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.warn('This browser does not support desktop notifications');
    return 'unsupported';
  }
  
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.error('Error requesting notification permission:', err);
    return 'denied';
  }
}

/**
 * Show a browser notification (if granted)
 */
export function showBrowserNotification(title, body) {
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return false;
  }
  
  try {
    const options = {
      body: body,
      icon: '/favicon.ico', // standard Vite favicon
      badge: '/favicon.ico',
      tag: 'task-reminder-' + Date.now(),
      requireInteraction: true
    };
    
    const notification = new Notification(title, options);
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch (err) {
    console.error('Failed to show browser notification:', err);
    return false;
  }
}

/**
 * Formats a phone number for WhatsApp wa.me links
 * e.g., converts "+1 (555) 019-2834" to "15550192834"
 */
function cleanPhoneNumber(phone) {
  if (!phone) return '';
  // Remove all non-numeric characters except for leading "+" (which we will strip anyway)
  let cleaned = phone.replace(/\D/g, '');
  return cleaned;
}

/**
 * Generates a WhatsApp Click-to-Chat URL
 */
export function getWhatsAppUrl(phone, task) {
  const cleanPhone = cleanPhoneNumber(phone);
  
  const greeting = `Hello ${task.assignee || 'there'},`;
  const body = `This is a reminder for the task: *"${task.title || 'Untitled Task'}"*.`;
  const details = `\n- *Priority:* ${task.priority || 'Medium'}\n- *Deadline:* ${task.deadline || 'No Deadline'}\n- *Note:* ${task.notes || 'N/A'}`;
  const action = `\n\nPlease review and update the status. Thanks!`;
  
  const fullText = encodeURIComponent(`${greeting}\n\n${body}${details}${action}`);
  
  if (cleanPhone) {
    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${fullText}`;
  } else {
    // Return shareable link openable in WhatsApp without specified contact
    return `https://api.whatsapp.com/send?text=${fullText}`;
  }
}

/**
 * Sends an email using EmailJS REST API.
 * This does not require any backend! The client calls the EmailJS API directly.
 * 
 * @param {Object} credentials { serviceId, templateId, publicKey }
 * @param {Object} task The task object
 * @returns {Promise<{success: boolean, message: string}>}
 */
export async function sendEmailJSNotification(credentials, task) {
  const { serviceId, templateId, publicKey } = credentials;
  
  if (!serviceId || !templateId || !publicKey) {
    return {
      success: false,
      message: 'EmailJS credentials are not configured. Go to settings to set them up.'
    };
  }

  if (!task.assigneeEmail) {
    return {
      success: false,
      message: 'No Gmail address specified for the task assignee.'
    };
  }

  const payload = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    template_params: {
      to_email: task.assigneeEmail,
      to_name: task.assignee || 'Team Member',
      task_title: task.title || 'Untitled Task',
      priority: task.priority || 'Medium',
      deadline: task.deadline || 'No Deadline',
      notes: task.notes || 'N/A',
      status: task.status || 'Todo',
      sheet_name: task.sheetName || 'Task Sheet'
    }
  };

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      return { success: true, message: `Email notification sent successfully to ${task.assigneeEmail}!` };
    } else {
      const errorText = await response.text();
      return {
        success: false,
        message: `Failed to send email: ${errorText || response.statusText} (${response.status})`
      };
    }
  } catch (err) {
    console.error('EmailJS request error:', err);
    return {
      success: false,
      message: `Failed to send email due to a network error: ${err.message}`
    };
  }
}
