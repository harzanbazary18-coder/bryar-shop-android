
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
    try {
      const auth = firebase.auth();

      if (!auth.currentUser) {
        await auth.signInAnonymously();
      }

      const user = auth.currentUser;

      await firebase.firestore()
        .collection('pushTokens')
        .doc(user.uid)
        .set({
          token: token.value,
          platform: 'android',
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

      button.textContent = 'ئاگادارکردنەوەکان چالاکن ✓';

    } catch (error) {
      console.error('Token save error:', error);
      button.textContent = 'هەڵە: ' + (error.code || error.message);
    }
  });

  PushNotifications.addListener('registrationError', (error) => {
    console.error('Push registration error:', error);
    button.textContent = 'هەڵە لە تۆمارکردنی ئاگادارکردنەوە';
  });

  button.addEventListener('click', async () => {
    try {
      button.textContent = 'چاوەڕێ بکە...';

      const auth = firebase.auth();

      if (!auth.currentUser) {
        await auth.signInAnonymously();
      }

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
      button.textContent = 'هەڵە: ' + (error.code || error.message);
    }
  });
}
