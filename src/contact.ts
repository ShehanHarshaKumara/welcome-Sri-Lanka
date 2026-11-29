export const contactDetails = {
  email: "info.lankaravanatours@gmail.com",
  phone: "0769175501",
  phoneHref: "tel:+94769175501",
  location: "Hikkaduwa, Sri Lanka",
}

export function createEmailDraftLinks(subject: string, body: string) {
  const recipient = contactDetails.email
  const emailBody = body.replace(/\r\n?|\n/g, "\r\n")
  const gmailParameters = new URLSearchParams({ view: "cm", fs: "1", to: recipient, su: subject, body: emailBody })

  return {
    gmailHref: `https://mail.google.com/mail/?${gmailParameters}`,
    emailHref: `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailBody)}`,
  }
}
