/**
 * @swagger
 * components:
 *   schemas:
 *     Work:
 *       type: object
 *       required:
 *         - title
 *         - clientId
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the work
 *         title:
 *           type: string
 *           description: The title of the work
 *         clientId:
 *           type: integer
 *           description: The client ID associated with the work
 *         composer:
 *           type: string
 *           description: The composer of the work
 *           minLength: 1
 *           maxLength: 255
 *         originalReleaseDate:
 *           type: string
 *           format: date
 *           description: The original release date of the work (YYYY-MM-DD format)
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the work was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the work was last updated
 *       example:
 *         id: 1
 *         title: Symphony No. 5
 *         clientId: 1
 *         composer: Ludwig van Beethoven
 *         originalReleaseDate: "1808-12-22"
 *         createdAt: "2025-03-03T12:00:00.000Z"
 *         updatedAt: "2025-03-03T12:00:00.000Z"
 *
 *     Client:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the client
 *         name:
 *           type: string
 *           description: The name of the client
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the client was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the client was last updated
 *       example:
 *         id: 1
 *         name: Music Publishing Co.
 *         createdAt: "2025-03-03T12:00:00.000Z"
 *         updatedAt: "2025-03-03T12:00:00.000Z"
 *
 *     User:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the user
 *         email:
 *           type: string
 *           description: The email of the user
 *         password:
 *           type: string
 *           format: password
 *           description: The user's password (never returned in responses)
 *         invitationToken:
 *           type: string
 *           description: Token for user invitation (never returned in responses)
 *         invitationTokenExpires:
 *           type: string
 *           format: date-time
 *           description: Expiration date for invitation token (never returned in responses)
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the user was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the user was last updated
 *       example:
 *         id: 1
 *         email: user@example.com
 *         createdAt: "2025-03-03T12:00:00.000Z"
 *         updatedAt: "2025-03-03T12:00:00.000Z"
 *
 *     Role:
 *       type: object
 *       required:
 *         - name
 *         - clientId
 *       properties:
 *         id:
 *           type: integer
 *           description: The auto-generated id of the role
 *         name:
 *           type: string
 *           description: The name of the role
 *         clientId:
 *           type: integer
 *           description: The client ID associated with the role
 *         userId:
 *           type: integer
 *           description: The user ID associated with the role
 *         catalogue:
 *           type: string
 *           enum: [Edit, View, None]
 *           description: The catalogue permission level
 *         userAdministration:
 *           type: string
 *           enum: [Edit, View, None]
 *           description: The user administration permission level
 *         billing:
 *           type: string
 *           enum: [Edit, View, None]
 *           description: The billing permission level
 *         delivery:
 *           type: string
 *           enum: [Edit, View, None]
 *           description: The delivery permission level
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: The date the role was created
 *         updatedAt:
 *           type: string
 *           format: date-time
 *           description: The date the role was last updated
 *       example:
 *         id: 1
 *         name: Admin
 *         clientId: 1
 *         userId: 1
 *         catalogue: Edit
 *         userAdministration: Edit
 *         billing: Edit
 *         delivery: Edit
 *         createdAt: "2025-03-03T12:00:00.000Z"
 *         updatedAt: "2025-03-03T12:00:00.000Z"
 *
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           description: Error message
 *         error:
 *           type: string
 *           description: Detailed error information
 *       example:
 *         message: An error occurred
 *         error: Detailed error information
 *
 *   responses:
 *     UnauthorizedError:
 *       description: Access token is missing or invalid
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *           example:
 *             message: Authentication required
 *
 *     ForbiddenError:
 *       description: User does not have permission to access the resource
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *           example:
 *             message: Access denied
 *
 *     BadRequestError:
 *       description: Invalid request parameters
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *           example:
 *             message: Invalid request parameters
 *
 *     NotFoundError:
 *       description: Resource not found
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *           example:
 *             message: Resource not found
 *
 *     ServerError:
 *       description: Internal server error
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Error'
 *           example:
 *             message: Internal server error
 *             error: Detailed error information
 */
