// ¿Quién es el visitante de verdad? (para los límites de intentos por IP)
//
// En producción, una petición pasa por:  visitante → Cloudflare → proxy de Render → Cerebrito
// Cada proxy agrega a X-Forwarded-For la dirección de quien le habló. Express lee esa lista de
// derecha a izquierda y se queda con la primera dirección en la que NO confía: esa es req.ip.
//
// Confiamos en:
//   1. el proxy de Render (el primer salto, siempre), y
//   2. las direcciones de Cloudflare (lista oficial: https://www.cloudflare.com/ips/).
// Así req.ip es la IP real del visitante y no la de Cloudflare (que comparten miles de personas).
// Si alguien se salta Cloudflare y habla directo con Render, su IP no es de Cloudflare y no se
// confía en lo que escribió en X-Forwarded-For: req.ip es su propia IP. No se puede falsificar.
import net from 'node:net';

// Lista oficial (revisada el 25/12/2026). Cloudflare la cambia muy rara vez.
export const CLOUDFLARE_IPV4 = [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18',
  '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17',
  '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22'
];
export const CLOUDFLARE_IPV6 = [
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32',
  '2a06:98c0::/29', '2c0f:f248::/32'
];

const lista = new net.BlockList();
for (const r of CLOUDFLARE_IPV4) { const [ip, n] = r.split('/'); lista.addSubnet(ip, Number(n), 'ipv4'); }
for (const r of CLOUDFLARE_IPV6) { const [ip, n] = r.split('/'); lista.addSubnet(ip, Number(n), 'ipv6'); }

/** ¿Esta dirección es de Cloudflare? Acepta IPv4, IPv6 e IPv4 escrita como IPv6 (::ffff:1.2.3.4). */
export function esCloudflare(direccion) {
  let ip = String(direccion || '').trim();
  const mapeada = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapeada) ip = mapeada[1];
  const tipo = net.isIP(ip);
  if (!tipo) return false;
  return lista.check(ip, tipo === 4 ? 'ipv4' : 'ipv6');
}

/**
 * Para app.set('trust proxy', …): Express la llama con cada dirección de la cadena, empezando por
 * la conexión directa (i = 0, el proxy de Render) y siguiendo por X-Forwarded-For de derecha a izquierda.
 */
export const confianzaProxy = (direccion, i) => i === 0 || esCloudflare(direccion);
