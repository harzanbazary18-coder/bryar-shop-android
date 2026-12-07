
import { PushNotifications } from '@capacitor/push-notifications';

if (window.Capacitor && window.Capacitor.isNativePlatform()) {
  const button = document.createElement('button');

  button.textContent = 'چالاککردنی ئاگادارکردنەوەکان';
  button.style.cssText = `
    position:fixed;
    bottom:20px;
    left:15px;
    right:15px;
    z-index:99999;
    padding:15px;
    border:0;
    border-radius:12px;
    background:#17304b;
    color:white;
    font-size:16px;
  `;

  document.body.appendChild(button);

  PushNotifications.addListener('registration', async (token) => {
    console.log('FCM Token:', token.value);

    try {
      await firebase.firestore()
        .collection('pushTokens')
        .doc(token.value)
        .set({
          token: token.value,
          platform: 'android',
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        });
      button.textContent = 'ئاگادارکردنەوەکان چالاکن ✓';
    } catch (error) {
      console.error('Token save error:', error);
      button.textContent = 'تۆمارکردنی ئاگادارکردنەوە سەرکەوتوو نەبوو';
    }
  });

  PushNotifications.addListener('registrationError', (error) => {
    console.error('Push registration error:', error);
    button.textContent = 'هەڵە لە چالاککردنی ئاگادارکردنەوە';
  });

  button.addEventListener('click', async () => {
    try {
      let permission = await PushNotifications.checkPermissions();

      if (permission.receive !== 'granted') {
        permission = await PushNotifications.requestPermissions();
      }

      if (permission.receive === 'granted') {
        await PushNotifications.register();
        button.textContent = 'چاوەڕێی تۆمارکردن...';
      } else {
        button.textContent = 'ڕێگەپێدان نەدرا';
      }
    } catch (error) {
      console.error(error);
      button.textContent = 'دووبارە هەوڵ بدەرەوە';
    }
  });
}
