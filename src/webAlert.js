// No navegador, o Alert.alert do React Native não faz nada.
// Este arquivo troca por window.alert / window.confirm só na web,
// para as mensagens, o "Sair da conta" e o "Excluir produto" funcionarem lá também.
import { Alert, Platform } from 'react-native';

if (Platform.OS === 'web') {
  Alert.alert = (title, message, buttons) => {
    const text = [title, message].filter(Boolean).join('\n\n');
    if (!buttons || buttons.length <= 1) {
      window.alert(text);
      buttons?.[0]?.onPress?.();
      return;
    }
    const ok = buttons.find((b) => b.style !== 'cancel');
    const cancel = buttons.find((b) => b.style === 'cancel');
    if (window.confirm(text)) ok?.onPress?.();
    else cancel?.onPress?.();
  };
}
