import 'package:flutter_tts/flutter_tts.dart';
import 'package:audioplayers/audioplayers.dart';
import '../models/order.dart';

// Avisos de voz y sonido para las órdenes que entran.
class TtsService {
  static final FlutterTts _tts = FlutterTts();
  static final AudioPlayer _audioPlayer = AudioPlayer();

  // Prepara la voz en español de México.
  static Future<void> init() async {
    await _tts.setLanguage('es-MX');
    await _tts.setSpeechRate(0.5);
    await _tts.setVolume(1.0);
    await _tts.setPitch(1.0);
  }

  // Anuncia la orden nueva y lanza el sonido de aviso.
  static Future<void> speakNewOrder(OrderModel order) async {
    try {
      // Sonido de aviso; si falla, igual se intenta la voz.
      await _audioPlayer.play(UrlSource('https://menutech.services/assets/audio/notification.mp3'));
    } catch (e) {
      // Sin audio disponible, solo queda la voz.
    }

    try {
      await _tts.speak('¡Nueva orden de tragalero! Cliente ${order.customerName}. Total: \$${order.total.toStringAsFixed(2)}');
    } catch (e) {
      // La voz tampoco está disponible.
    }
  }

  // Lee en voz alta el texto que recibe.
  static Future<void> speakText(String text) async {
    try {
      await _tts.speak(text);
    } catch (e) {
      // Se ignora el error para no cortar la conversación.
    }
  }
}
