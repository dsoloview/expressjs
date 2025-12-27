import express from 'express';
import { linkController } from '../di/container.js';

const router = express.Router();
router.use(express.json());

router.post('/links', linkController.create);
router.get('/:slug', linkController.redirect);

export default router;
