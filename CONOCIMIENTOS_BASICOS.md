# Aplicaciones Distribuidas — Guía de Conceptos Fundamentales

> Basado en el proyecto **"Gestión de Vehículos"** (NestJS + PostgreSQL)

---

## 1. ¿Qué es una Aplicación Distribuida?

Es un sistema cuyos **componentes están en diferentes nodos (computadoras) conectados por red**, que se coordinan y comunican intercambiando mensajes para lograr un objetivo común.

| Sistema Centralizado | Sistema Distribuido |
|---|---|
| Todo en un solo servidor | Múltiples servidores cooperando |
| Base de datos y lógica juntos | Servicios separados comunicados por red |
| Escalabilidad vertical (más hardware al mismo servidor) | Escalabilidad horizontal (más servidores) |

---

## 2. Conceptos Clave Ilustrados en Este Proyecto

### 2.1. Cliente-Servidor (Arquitectura Base)

Este proyecto es un **servidor REST** escuchando peticiones HTTP en el puerto 3000. Cualquier cliente (Postman, frontend web, otra API) puede consumirlo.

Cada endpoint representa una **interfaz de servicio** bien definida:

| Método | Ruta | Acción |
|--------|------|--------|
| `POST` | `/vehiculos` | Crear vehículo |
| `GET` | `/vehiculos` | Listar vehículos |
| `GET` | `/vehiculos/:id` | Obtener uno |
| `PATCH` | `/vehiculos/:id` | Actualizar parcialmente |
| `DELETE` | `/vehiculos/:id` | Eliminar |

**¿Por qué es importante?** En sistemas distribuidos, cada servicio expone una interfaz (API) para que otros componentes se comuniquen con él. La **separación cliente-servidor** permite que ambos evolucionen independientemente.

### 2.2. API REST (Representational State Transfer)

REST es el estilo arquitectónico más usado para comunicación entre servicios. Se basa en:

- **Recursos** identificados por URL (`/vehiculos/123e4567-...`)
- **Verbos HTTP** con semántica estándar (GET=leer, POST=crear, PATCH=actualizar, DELETE=borrar)
- **Stateless** (sin estado): cada petición contiene toda la información necesaria; el servidor no guarda contexto entre llamadas

```typescript
// src/vehiculos/vehiculos.controller.ts
@Controller('vehiculos')
export class VehiculosController {
  @Get()
  async findAll(): Promise<ResponseVehiculoDto[]> {
    const vehiculos = await this.vehiculosService.findAll();
    return vehiculos.map(VehiculosController.toResponse);
  }
}
```

**¿Por qué stateless?** En un sistema distribuido, si el servidor A muere, el servidor B puede atender la siguiente petición sin problemas porque no hay estado atado a A.

### 2.3. Capas (Layered Architecture)

El proyecto separa responsabilidades en capas:

```
Controller (recibe HTTP, delega)
    ↓
Service (lógica de negocio)
    ↓
Repository (ORM → base de datos)
```

Esta separación es **fundamental en sistemas distribuidos**. Cada capa puede escalarse por separado, reemplazarse o distribuirse entre nodos.

### 2.4. Middleware / Interceptores

NestJS, como framework moderno, maneja conceptos avanzados como **interceptores, guards, pipes y filters**. Estos son análogos a componentes como **API Gateways** o **Middleware** en arquitecturas distribuidas: interceptan, transforman y validan mensajes en el camino.

### 2.5. Inyección de Dependencias

El patrón de **Dependency Injection** (DI) desacopla componentes. En el controlador se inyecta un servicio sin conocer sus detalles:

```typescript
constructor(private readonly vehiculosService: VehiculosService) {}
```

En sistemas distribuidos, la DI se extiende a **Service Discovery**: un componente "inyecta" la ubicación de otro servicio sin saber su dirección IP concreta.

### 2.6. Patrón de Fábrica (Factory Pattern)

La clase `FactoryVehiculos` decide en tiempo de ejecución qué tipo de vehículo crear:

```typescript
export class FactoryVehiculos {
  static crear(dto: CreateVehiculoDto): Vehiculo {
    switch (dto.tipo) {
      case 'Auto':     return new Auto();
      case 'Moto':     return new Motocicleta();
      case 'Camioneta': return new Camioneta();
    }
  }
}
```

**Relevancia distribuida:** Las fábricas se usan para instanciar conectores a diferentes servicios externos (ej: fábrica de clientes HTTP para distintos proveedores de pago).

### 2.7. Configuración por Entorno (12-Factor App)

El proyecto usa `.env` para configurar la base de datos según el entorno:

```typescript
ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' })
```

Esto sigue el **tercer factor de la metodología 12-Factor**: "Guardar la configuración en el entorno". En un sistema distribuido, el mismo código se despliega en desarrollo, staging y producción con diferentes configuraciones.

### 2.8. Identificadores UUID (Universally Unique Identifier)

El proyecto usa `PrimaryGeneratedColumn('uuid')` para las IDs. Los UUIDs son **globalmente únicos** sin necesidad de coordinación centralizada.

**¿Por qué UUIDs en sistemas distribuidos?** Porque diferentes nodos pueden generar IDs sin colisionar, sin necesidad de un contador central (como `SERIAL` en PostgreSQL). Escenario típico: dos servidores crean un vehículo al mismo tiempo; ambos generan un UUID distinto aunque estén en servidores separados.

---

## 3. Conceptos que Faltan para Ser un "Verdadero" Sistema Distribuido

Este proyecto es un **monolito** (una sola aplicación que lo hace todo). Para convertirlo en un sistema distribuido necesitaría:

### 3.1. Descomposición en Microservicios

Separar funcionalidades en servicios independientes:

```
[Hoy]                         [Distribuido]
vehiculos-service            vehiculos-service (API de vehículos)
(Base de datos única)        auth-service (autenticación)
                             users-service (usuarios)
                             notifications-service (notificaciones)
```

Cada uno con su propia base de datos y desplegable independientemente.

### 3.2. Comunicación Asíncrona (Message Brokers)

Agregar un **message broker** (RabbitMQ, Apache Kafka) para comunicación asíncrona entre servicios:

- Cuando se crea un vehículo → publicar evento `vehiculo.creado`
- El servicio de notificaciones consume el evento y envía un email
- El servicio de inventario consume el evento y actualiza su stock

### 3.3. API Gateway

Poner un gateway entre los clientes y los servicios para manejar autenticación, rate limiting, logging centralizado y enrutamiento.

### 3.4. Descubrimiento de Servicios (Service Discovery)

Cuando hay múltiples instancias de un servicio, necesitamos que encuentren unas a otras sin IPs hardcodeadas. Herramientas como **Consul**, **Eureka** o **Kubernetes DNS** resuelven esto.

### 3.5. Tolerancia a Fallos

En sistemas distribuidos, los fallos son la norma, no la excepción. Patrones necesarios:

| Patrón | Propósito |
|--------|-----------|
| **Circuit Breaker** | Evita llamar a un servicio caído repetidamente |
| **Retry** | Reintenta operaciones fallidas con backoff |
| **Bulkhead** | Aísla recursos para que un fallo no se propague |
| **Timeout** | Límite de tiempo de espera para cada operación |

### 3.6. Trazabilidad Distribuida (Distributed Tracing)

Una sola petición puede atravesar 10 servicios. Herramientas como **Jaeger** o **OpenTelemetry** permiten rastrear la travesía completa.

---

## 4. Patrón DTO y Validación en la Frontera del Servicio

Cada petición que cruza la red debe ser validada en la entrada. Este proyecto usa **DTOs** (Data Transfer Objects) con decoradores:

```typescript
export class CreateVehiculoDto {
  @IsIn(['Auto', 'Moto', 'Camioneta'])
  tipo!: string;

  @ValidateNested()
  @Type((opts) => {
    const object = opts?.object as CreateVehiculoDto;
    switch (object.tipo) {
      case 'Auto':     return AutoDto;
      case 'Moto':     return MotoDto;
      case 'Camioneta': return CamionetaDto;
    }
  })
  datos!: AutoDto | MotoDto | CamionetaDto;
}
```

**Principio clave:** Nunca confíes en datos que vienen por la red (never trust the network). Valida, sanitiza y transforma todo antes de usarlo.

---

## 5. Base de Datos en Sistemas Distribuidos

Actualmente, el proyecto usa **PostgreSQL** en un solo nodo con `synchronize: true` (creación automática de tablas, útil solo en desarrollo).

En producción distribuida se necesitarían:

| Concepto | Qué Aporta |
|----------|-----------|
| **Replicación** | Datos duplicados en varios servidores para alta disponibilidad |
| **Sharding** | Datos particionados entre servidores para escalar escrituras |
| **CQRS** | Separar lecturas de escrituras (Command Query Responsibility Segregation) |
| **Caching** | Redis/Memcached para reducir carga en la BD |

---

## 6. El Modelo de Madurez de Richardson (REST Maturity Model)

Leonard Richardson definió 3 niveles de madurez REST. Este proyecto llega al **Nivel 2**:

| Nivel | Nombre | Presente |
|-------|--------|----------|
| 0 | The Swamp of POX (solo un endpoint) | ❌ |
| 1 | Resources (múltiples URLs) | ✅ `/vehiculos`, `/vehiculos/:id` |
| 2 | HTTP Verbs (GET, POST, PATCH, DELETE) | ✅ |
| 3 | Hypermedia Controls (HATEOAS) | ❌ Enlaces a recursos relacionados |

---

## 7. Glosario Rápido

| Término | Significado |
|---------|-------------|
| **REST** | Estilo arquitectónico basado en recursos y verbos HTTP |
| **Stateless** | Sin estado — el servidor no guarda contexto entre peticiones |
| **DTO** | Objeto que transporta datos entre procesos, normalmente validado |
| **ORM** | Mapeo Objeto-Relacional (TypeORM traduce clases a tablas SQL) |
| **Inyección de Dependencias** | El framework provee las dependencias sin que las clases las creen |
| **Gateway** | Punto único de entrada que enruta a servicios internos |
| **Broker** | Middleware de mensajería que desacopla emisores y receptores |
| **Discovery** | Mecanismo para que servicios se encuentren entre sí en la red |
| **Tolerancia a Fallos** | Capacidad de un sistema de seguir funcionando aunque falle un componente |

---

## 8. Aprendizajes Clave para tu Carrera

1. **Sistemas distribuidos NO son solo APIs REST** — pero REST es la puerta de entrada. Domínalo bien.

2. **Fallos van a ocurrir** — el diseño de sistemas distribuidos es, en esencia, el arte de manejar fallos. Siempre pregunta: "¿qué pasa si este servicio no responde?".

3. **Desacoplamiento** — entre más separados estén los componentes en red, más libres son para evolucionar, escalar y fallar sin derribar todo.

4. **Consistencia vs Disponibilidad** — el Teorema CAP dice que en un sistema distribuido no puedes tener consistencia, disponibilidad y tolerancia a particiones al mismo tiempo. Siempre sacrificas una.

5. **Observabilidad** — en un sistema distribuido no puedes "entrar por SSH al servidor" a revisar. Necesitas logs, métricas y tracing desde el día 1.

6. **Este proyecto actual es un monolito** — y está bien porque es tu base. El salto siguiente es aprender a dividirlo en servicios sin romperlo.

---

## Lecturas Recomendadas

- *Modern Software Engineering* — David Farley (enfoque práctico)
- *Building Microservices* — Sam Newman
- *Designing Data-Intensive Applications* — Martin Kleppmann
- *Site Reliability Engineering* — Google (gratuito online)
- Patrón 12-Factor App: https://12factor.net/es/
