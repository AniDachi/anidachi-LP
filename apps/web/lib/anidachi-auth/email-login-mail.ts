import type { SiteLanguage } from "../locale/site";
import { sendTransactionalEmail } from "../transactional-email";

export function emailCodeMessage(code: string, lang: SiteLanguage="en") {
	if (!/^\d{6}$/.test(code)) throw new Error("Invalid email code");
  const [subject,heading,lead,enter,expires,safety,plain] = {
    en:["Your AniDachi sign-in code","Your sign-in code","Your AniDachi sign-in code is","Enter this code in the window where you requested it.","Expires in 10 minutes.","If you didn’t request this code, you can ignore this email. Never share your code.","Enter it in the window where you requested it. This code expires in 10 minutes."],
    "pt-BR":["Seu código de acesso ao AniDachi","Seu código de acesso","Seu código de acesso ao AniDachi é","Digite o código na janela em que você o solicitou.","Expira em 10 minutos.","Se você não solicitou este código, ignore este e-mail. Nunca compartilhe seu código.","Digite o código na janela em que você o solicitou. Ele expira em 10 minutos."],
    it:["Il tuo codice di accesso ad AniDachi","Codice di accesso","Il tuo codice di accesso ad AniDachi","Inserisci questo codice nella finestra in cui lo hai richiesto.","Il codice scade tra 10 minuti.","Se non hai richiesto il codice, ignora questa email. Non condividerlo con nessuno.","Inserisci il codice nella finestra in cui lo hai richiesto. Scade tra 10 minuti."],
    ko:["AniDachi 로그인 코드","로그인 코드","AniDachi 로그인 코드","코드를 요청한 창에 아래 코드를 입력하세요.","이 코드는 10분 후에 만료됩니다.","직접 요청하지 않으셨다면 이 이메일을 무시하세요. 코드는 절대 다른 사람에게 알려 주지 마세요.","코드를 요청한 창에 입력하세요. 이 코드는 10분 후에 만료됩니다."],
    fr:["Ton code de connexion AniDachi","Ton code de connexion","Voici ton code de connexion AniDachi","Saisis ce code dans la fenêtre où tu l’as demandé.","Il expire dans 10 minutes.","Si tu n’as pas demandé ce code, ignore cet e-mail. Ne partage jamais ton code.","Saisis-le dans la fenêtre où tu l’as demandé. Il expire dans 10 minutes."],
    es:["Tu código de acceso a AniDachi","Tu código de acceso","Tu código de acceso a AniDachi es","Introduce el código en la ventana donde lo solicitaste.","Caduca en 10 minutos.","Si no has solicitado este código, puedes ignorar este correo. Nunca compartas tu código.","Introdúcelo en la ventana donde lo solicitaste. Caduca en 10 minutos."],
    de:["Dein AniDachi-Anmeldecode","Dein Anmeldecode","Dein AniDachi-Anmeldecode lautet","Gib den Code in dem Fenster ein, in dem du ihn angefordert hast.","Gültig für 10 Minuten.","Falls du diesen Code nicht angefordert hast, kannst du diese E-Mail ignorieren. Gib deinen Code niemals weiter.","Gib ihn im Fenster ein, in dem du ihn angefordert hast. Der Code ist 10 Minuten gültig."]
  }[lang];
  return {
    subject,
    text:`${lead} ${code}.\n\n${plain}\n\n${safety}\n\nAniDachi`,
		html: `<!doctype html>
<html lang="${lang}" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#f6f4f0">
<table role="presentation" lang="${lang}" dir="ltr" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f4f0" style="width:100%;background-color:#f6f4f0">
<tr><td align="center" style="padding:32px 16px">
<!--[if mso]><table role="presentation" width="480" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:480px;background-color:#ffffff;border:1px solid #e8e4de;border-radius:20px;color:#202020;font-family:Arial,Helvetica,sans-serif">
<tr><td style="padding:28px 24px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
<tr>
<td width="40" valign="middle"><img src="https://www.anidachi.app/Anidachi_logo.png" width="40" height="40" alt="" style="display:block;width:40px;height:40px;border:0"></td>
<td valign="middle" style="padding-left:10px;font-size:22px;line-height:28px;font-weight:bold;color:#202020">AniDachi</td>
</tr>
</table>
<h1 style="margin:24px 0 12px;font-size:24px;line-height:32px;font-weight:bold;color:#202020">${heading}</h1>
<p style="margin:0;font-size:15px;line-height:24px;color:#555555">${enter}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%">
<tr><td style="padding:24px 0 0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f6f4f0" style="width:100%;background-color:#f6f4f0;border-radius:12px">
<tr><td align="center" style="padding:18px 12px;font-size:36px;line-height:44px;font-weight:bold;letter-spacing:6px;white-space:nowrap;color:#202020">${code}</td></tr>
</table>
</td></tr>
</table>
<p style="margin:12px 0 24px;text-align:center;font-size:13px;line-height:20px;color:#666666">${expires}</p>
<p style="margin:0;font-size:13px;line-height:21px;color:#666666">${safety}</p>
</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>`,
	};
}

export async function sendEmailLoginCode(email: string, code: string, challengeId: string, lang?:SiteLanguage): Promise<void> {
	return sendTransactionalEmail(email, emailCodeMessage(code,lang), `email-login/${challengeId}`);
}
