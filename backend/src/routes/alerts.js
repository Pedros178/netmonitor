import { Router } from 'express';

const router = Router();

// Alerts service is shared via app.locals
router.get('/', (req, res) => {
  const svc = req.app.locals.alertsService;
  if (!svc) return res.json({ success: true, data: { alerts: [], stats: {} } });
  const filters = {};
  if (req.query.severity) filters.severity = req.query.severity;
  if (req.query.metric) filters.metric = req.query.metric;
  if (req.query.unacknowledged === 'true') filters.unacknowledged = true;
  res.json({ success: true, data: { alerts: svc.getAll(filters), stats: svc.getStats() } });
});

router.patch('/:id/acknowledge', (req, res) => {
  const svc = req.app.locals.alertsService;
  if (!svc) return res.status(404).json({ success: false, error: 'Service unavailable' });
  const ok = svc.acknowledge(req.params.id);
  res.json({ success: ok, message: ok ? 'Alert acknowledged' : 'Alert not found' });
});

router.patch('/acknowledge-all', (req, res) => {
  const svc = req.app.locals.alertsService;
  if (!svc) return res.status(404).json({ success: false, error: 'Service unavailable' });
  const count = svc.acknowledgeAll();
  res.json({ success: true, data: { acknowledged: count } });
});

router.delete('/clear', (req, res) => {
  const svc = req.app.locals.alertsService;
  if (svc) svc.clear();
  res.json({ success: true, message: 'Alerts cleared' });
});

export default router;
