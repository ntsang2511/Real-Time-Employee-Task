const axios = require("axios");

const sendSMS = async (to, message) => {
  const response = await axios.post(
    `https://${process.env.INFOBIP_BASE_URL}/sms/2/text/advanced`,
    {
      messages: [
        {
          destinations: [{ to: to.replace("+", "") }],
          from: "ServiceSMS",
          text: message,
        },
      ],
    },
    {
      headers: {
        Authorization: `App ${process.env.INFOBIP_API_KEY}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    },
  );
  return response.data;
};

module.exports = { sendSMS };
