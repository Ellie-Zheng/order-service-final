'use strict'

// Generate a unique identifier for each new order.
const { randomUUID } = require('node:crypto')

module.exports = async function (fastify, opts) {
  fastify.post('/', async function (request, reply) {
    // Assign a unique order ID before publishing the message.
    const orderId = randomUUID().replace(/-/g, '')
    const msg = {
      ...request.body,
      orderId: orderId
    }
    try {
      // Use the same identifier for the order and Service Bus message.
      await fastify.sendMessage(
        Buffer.from(JSON.stringify(msg)),
        orderId
      )
    } catch (err) {
      request.log.error({ err }, 'Order queue delivery failed')
      return reply.code(503).send({ error: 'Order queue did not confirm delivery' })
    }
    // Return the order ID after the broker confirms delivery.
    return reply.code(201).send({ orderId: orderId })
  })

  fastify.get('/health', async function (request, reply) {
    const appVersion = process.env.APP_VERSION || '0.1.0'
    return { status: 'ok', version: appVersion }
  })

  fastify.get('/hugs', async function (request, reply) {
    return { hugs: fastify.someSupport() }
  })
}
