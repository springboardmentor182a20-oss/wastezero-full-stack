import axios from "axios";

const verifyCaptcha = async (req, res, next) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ message: "Captcha token missing" });
    }

    const response = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${process.env.RECAPTCHA_SECRET}&response=${token}`
    );

    if (!response.data.success) {
      return res.status(400).json({ message: "Captcha verification failed" });
    }

    next();
  } catch (error) {
    console.error("Captcha error:", error.message);
    res.status(500).json({ message: "Captcha verification error" });
  }
};

export default verifyCaptcha;