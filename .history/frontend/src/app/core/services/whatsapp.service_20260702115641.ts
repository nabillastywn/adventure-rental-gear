export async function sendWhatsApp(phone: string, message: string) {
  // sementara mock dulu (belum pakai API WA resmi)

  console.log('==============================');
  console.log('📲 WHATSAPP SENT');
  console.log('To:', phone);
  console.log('Message:');
  console.log(message);
  console.log('==============================');

  return true;
}
