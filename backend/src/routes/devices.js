import { Router } from 'express';
import si from 'systeminformation';

const router = Router();

// GET /api/devices
router.get('/', async (req, res, next) => {
  try {
    const [ifaces, os] = await Promise.all([si.networkInterfaces(), si.osInfo()]);
    const ifaceList = Array.isArray(ifaces) ? ifaces : [ifaces];

    const localDevice = {
      id: 'local',
      name: os.hostname,
      ip: ifaceList.find(i => i.ip4 && !i.ip4.startsWith('127'))?.ip4 || '127.0.0.1',
      mac: ifaceList.find(i => i.mac && i.mac !== '00:00:00:00:00:00')?.mac || 'N/A',
      status: 'online',
      type: 'local',
      os: `${os.distro} ${os.release}`,
      arch: os.arch,
      ifaces: ifaceList.map(i => ({ name: i.iface, ip4: i.ip4, ip6: i.ip6, mac: i.mac, type: i.type })),
      lastSeen: Date.now(),
    };

    res.json({ success: true, data: { devices: [localDevice], total: 1, online: 1 } });
  } catch (err) { next(err); }
});

// GET /api/devices/info - detailed system info
router.get('/info', async (req, res, next) => {
  try {
    const [os, cpu, mem, system, bios] = await Promise.all([
      si.osInfo(), si.cpu(), si.mem(), si.system(), si.bios().catch(() => ({})),
    ]);
    res.json({
      success: true,
      data: {
        system: { manufacturer: system.manufacturer, model: system.model, serial: system.serial, uuid: system.uuid },
        os: { platform: os.platform, distro: os.distro, release: os.release, hostname: os.hostname, arch: os.arch, kernel: os.kernel, codename: os.codename, logofile: os.logofile },
        cpu: { manufacturer: cpu.manufacturer, brand: cpu.brand, speed: cpu.speed, cores: cpu.cores, physicalCores: cpu.physicalCores, socket: cpu.socket },
        ram: { total: mem.total },
        bios: { vendor: bios.vendor, version: bios.version, releaseDate: bios.releaseDate },
        uptime: si.time().uptime,
      },
    });
  } catch (err) { next(err); }
});

export default router;
