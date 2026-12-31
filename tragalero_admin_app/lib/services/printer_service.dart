import 'dart:io';
import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/order.dart';
import '../models/printer.dart';
import 'supabase_service.dart';

// Envía tickets a la Epson TM-T20III por red local con comandos ESC/POS.
class PrinterService {
  // Comandos ESC/POS que entiende la impresora.
  static const List<int> escInit = [0x1B, 0x40];
  static const List<int> escAlignLeft = [0x1B, 0x61, 0x00];
  static const List<int> escAlignCenter = [0x1B, 0x61, 0x01];
  static const List<int> escAlignRight = [0x1B, 0x61, 0x02];
  static const List<int> escBoldOn = [0x1B, 0x45, 0x01];
  static const List<int> escBoldOff = [0x1B, 0x45, 0x00];
  static const List<int> escDoubleSize = [0x1D, 0x21, 0x11];
  static const List<int> escNormalSize = [0x1D, 0x21, 0x00];
  static const List<int> escCutPaper = [0x1D, 0x56, 0x41, 0x03];

  // Busca las impresoras del usuario y recurre al almacenamiento local si no hay.
  static Future<List<PrinterModel>> fetchPrinters() async {
    final user = SupabaseService.currentUser;
    List<PrinterModel> printers = [];

    if (user != null) {
      try {
        final response = await SupabaseService.client
            .from('tragalero_printers')
            .select('*')
            .eq('user_id', user.id);

        printers = (response as List)
            .map((p) => PrinterModel.fromMap(p))
            .toList();
      } catch (e) {
        // Sin respuesta de Supabase, se usan las guardadas en el dispositivo.
      }
    }

    // Copia local para seguir operando sin conexión.
    if (printers.isEmpty) {
      final prefs = await SharedPreferences.getInstance();
      final localJson = prefs.getString('local_printers');
      if (localJson != null) {
        final List decoded = json.decode(localJson);
        printers = decoded.map((p) => PrinterModel.fromMap(p)).toList();
      }
    }

    return printers;
  }

  // Guarda la impresora en Supabase y en el dispositivo.
  static Future<bool> addPrinter(PrinterModel printer) async {
    final user = SupabaseService.currentUser;
    bool savedRemote = false;

    if (user != null) {
      try {
        await SupabaseService.client.from('tragalero_printers').insert({
          'user_id': user.id,
          'name': printer.name,
          'ip': printer.ip,
          'port': printer.port,
          'status': 'online',
        });
        savedRemote = true;
      } catch (e) {
        // Si la nube falla, la impresora queda solo en local.
      }
    }

    // Respaldo local de la lista completa.
    final prefs = await SharedPreferences.getInstance();
    final List<PrinterModel> existing = await fetchPrinters();
    existing.add(printer);
    prefs.setString('local_printers', json.encode(existing.map((p) => p.toMap()).toList()));

    return savedRemote || true;
  }

  // Abre un socket con la impresora y manda un ticket de prueba.
  static Future<bool> testPrinterConnection(String ip, int port) async {
    try {
      final socket = await Socket.connect(ip, port, timeout: const Duration(seconds: 3));

      // Ticket de prueba: inicializa, centra el texto y corta el papel.
      final List<int> bytes = [];
      bytes.addAll(escInit);
      bytes.addAll(escAlignCenter);
      bytes.addAll(escBoldOn);
      bytes.addAll(latin1.encode('TRAGALERO - TEST EPSON TM-T20III\n\n'));
      bytes.addAll(escBoldOff);
      bytes.addAll(escAlignLeft);
      bytes.addAll(latin1.encode('Impresora Ethernet conectada correctamente.\nIP: $ip:$port\n\n\n\n'));
      bytes.addAll(escCutPaper);

      socket.add(bytes);
      await socket.flush();
      await socket.close();

      return true;
    } catch (e) {
      return false;
    }
  }

  // Imprime el ticket en la primera impresora configurada.
  static Future<bool> printOrderTicket(OrderModel order) async {
    final printers = await fetchPrinters();
    if (printers.isEmpty) return false;

    final targetPrinter = printers.first;
    try {
      final socket = await Socket.connect(targetPrinter.ip, targetPrinter.port, timeout: const Duration(seconds: 4));

      final List<int> bytes = [];
      bytes.addAll(escInit);

      // Encabezado del ticket.
      bytes.addAll(escAlignCenter);
      bytes.addAll(escDoubleSize);
      bytes.addAll(escBoldOn);
      bytes.addAll(latin1.encode('TRAGALERO\n'));
      bytes.addAll(escNormalSize);
      bytes.addAll(latin1.encode('TICKET DE ORDEN\n'));
      bytes.addAll(latin1.encode('================================\n\n'));

      // Datos del cliente y tipo de entrega.
      bytes.addAll(escAlignLeft);
      bytes.addAll(latin1.encode('Orden #: #${order.id}\n'));
      bytes.addAll(latin1.encode('Cliente: ${order.customerName}\n'));
      bytes.addAll(latin1.encode('Telefono: ${order.customerPhone}\n'));
      bytes.addAll(latin1.encode('Tipo: ${order.orderType == 'delivery' ? 'A Domicilio' : 'Para Llevar'}\n'));
      if (order.address.isNotEmpty) {
        bytes.addAll(latin1.encode('Direccion: ${order.address}\n'));
      }
      bytes.addAll(latin1.encode('================================\n'));
      bytes.addAll(escBoldOn);
      bytes.addAll(latin1.encode('PRODUCTOS:\n'));
      bytes.addAll(escBoldOff);

      // Productos con su nota de preparación.
      for (var item in order.items) {
        final line = '${item.quantity}x ${item.name}';
        final price = '\$${item.total.toStringAsFixed(2)}';
        bytes.addAll(latin1.encode('$line  $price\n'));
        if (item.instructions != null && item.instructions!.isNotEmpty) {
          bytes.addAll(latin1.encode('  Nota: "${item.instructions}"\n'));
        }
      }

      // Cierre con total, agradecimiento y corte de papel.
      bytes.addAll(latin1.encode('================================\n'));
      bytes.addAll(escAlignCenter);
      bytes.addAll(escDoubleSize);
      bytes.addAll(escBoldOn);
      bytes.addAll(latin1.encode('TOTAL: \$${order.total.toStringAsFixed(2)}\n'));
      bytes.addAll(escNormalSize);
      bytes.addAll(escBoldOff);
      bytes.addAll(latin1.encode('¡Gracias por su compra!\n\n\n\n'));
      bytes.addAll(escCutPaper);

      socket.add(bytes);
      await socket.flush();
      await socket.close();

      return true;
    } catch (e) {
      return false;
    }
  }
}
