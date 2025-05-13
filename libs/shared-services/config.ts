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
    url: process.env.LDAP_URL || 'ldap://BGCVDC-DC01.bgc-bd.com:389',
        bindDN: process.env.LDAP_BIND_DN || 'CN=Gate Permit,OU=ACC Service Account,OU=Service Account,DC=bgc-bd,DC=com',
        bindCredentials: process.env.LDAP_BIND_CREDENTIALS || 'G@t3#p3rm1t',
        searchBase: process.env.LDAP_SEARCH_BASE || 'DC=bgc-bd,DC=com',
        // searchFilter: process.env.LDAP_SEARCH_FILTER || '(sAMAccountName={{username}})',
        smtpHost: process.env.SMTP_HOST || 'smtp.bgc-bd.com',
        smtpPort: parseInt(process.env.SMTP_PORT) || 25,
        smtpUser: process.env.SMTP_USER || 'gatepermit@bgc-bd.com',
        smtpPass: process.env.SMTP_PASS || 'G@t3#p3rm1t',
}
export const configVariables = {
    ...config
}