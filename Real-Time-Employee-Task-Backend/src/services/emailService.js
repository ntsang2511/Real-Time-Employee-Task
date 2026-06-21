const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

const sendOTPEmail = async (to, code) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: 'Your Login Code',
    html: `<p>Your access code is: <strong>${code}</strong></p>`,
  })
}

const sendSetupEmail = async (to, setupLink) => {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: 'Set up your account',
    html: `
      <p>You have been added to the system.</p>
      <p>Click the link below to set up your account:</p>
      <a href="${setupLink}">${setupLink}</a>
    `,
  })
}

module.exports = { sendOTPEmail, sendSetupEmail }