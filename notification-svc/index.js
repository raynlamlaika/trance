import Fastify from "fastify";
import fastifyWebsocket from "@fastify/websocket";
import cors from "@fastify/cors"

const fastify = Fastify({
	logger: true,
});

fastify.register(cors);
fastify.register(fastifyWebsocket);

fastify.get("/health", async (requ, reply) => {
	return { status: "OK" };
});
fastify.post("/internal/v1/events", async (req, reply) => {
	return { payload: req.body };
})

try {
	await fastify.listen({ port: 8001 });
	fastify.log.info(`Server is running on port ${8001}`);
}catch (error){
	fastify.log.error(error);
	process.exit(1);
}