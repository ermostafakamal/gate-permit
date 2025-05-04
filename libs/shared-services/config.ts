const mailLiveURL = "http://localhost:2000/api/mailer";

export const config = {
    APP_DC: "https://gatepermit-be.bgc-bd.com/api",
     // APP_DC: "http://localhost:2000/api",
    // APP_DC: "http://gpdc.seplcloud.com:3011/api",
    whatsapp_redirection_url: 'http://dev.schemaxtech.in/#',
    whatsapp_notification_url: 'http://206.189.138.212:3000',
    whatsapp_broadcast_url: 'http://206.189.138.212:3232/api',
    APP_ID: 1,
    APP_Name: 'Gate Pass',
    APP_PRO_TICKET_URL: 'https://proticketx-v1-be.schemaxtech.in/static/helpx-bot/helpx-bot.js',
    IMAGE_UPLOAD_URL: 'https://gatepermit-be.bgc-bd.com/upload-files',
}
export const configVariables = {
    ...config
}