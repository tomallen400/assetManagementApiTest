const express = require('express');
const workController = require('../controllers/workController');
const { authenticate, authorizeWork } = require('../middleware/auth');
const { validateWorkRequest, validateWorkQuery, validateWorkId } = require('../middleware/validation');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Works
 *   description: API endpoints for managing works
 */

// Apply authentication middleware to all routes
router.use(authenticate);

/**
 * @swagger
 * /works:
 *   get:
 *     summary: Get all works
 *     tags: [Works]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: clientId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Client ID
 *     responses:
 *       200:
 *         description: A list of works
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Work'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/', validateWorkQuery, authorizeWork('View'), workController.getAllWorks);

/**
 * @swagger
 * /works/{id}:
 *   get:
 *     summary: Get a work by ID
 *     tags: [Works]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Work ID
 *       - in: query
 *         name: clientId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Client ID
 *     responses:
 *       200:
 *         description: A work object
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Work'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.get('/:id', validateWorkId, validateWorkQuery, authorizeWork('View'), workController.getWorkById);

/**
 * @swagger
 * /works:
 *   post:
 *     summary: Create a new work
 *     tags: [Works]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - clientId
 *             properties:
 *               title:
 *                 type: string
 *                 description: The title of the work
 *               clientId:
 *                 type: integer
 *                 description: The client ID
 *               composer:
 *                 type: string
 *                 description: The composer of the work
 *                 minLength: 1
 *                 maxLength: 255
 *               originalReleaseDate:
 *                 type: string
 *                 format: date
 *                 description: The original release date of the work (YYYY-MM-DD format)
 *     responses:
 *       201:
 *         description: Created work
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Work'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.post('/', validateWorkRequest, authorizeWork('Edit'), workController.createWork);

/**
 * @swagger
 * /works/{id}:
 *   put:
 *     summary: Update a work
 *     tags: [Works]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Work ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - clientId
 *             properties:
 *               title:
 *                 type: string
 *                 description: The title of the work
 *               clientId:
 *                 type: integer
 *                 description: The client ID
 *               composer:
 *                 type: string
 *                 description: The composer of the work
 *                 minLength: 1
 *                 maxLength: 255
 *               originalReleaseDate:
 *                 type: string
 *                 format: date
 *                 description: The original release date of the work (YYYY-MM-DD format)
 *     responses:
 *       200:
 *         description: Updated work
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Work'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.put('/:id', validateWorkId, validateWorkRequest, authorizeWork('Edit'), workController.updateWork);

/**
 * @swagger
 * /works/{id}:
 *   delete:
 *     summary: Delete a work
 *     tags: [Works]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Work ID
 *       - in: query
 *         name: clientId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Client ID
 *     responses:
 *       204:
 *         description: Work deleted
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 *       403:
 *         $ref: '#/components/responses/ForbiddenError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       500:
 *         $ref: '#/components/responses/ServerError'
 */
router.delete('/:id', validateWorkId, validateWorkQuery, authorizeWork('Edit'), workController.deleteWork);

module.exports = router;
