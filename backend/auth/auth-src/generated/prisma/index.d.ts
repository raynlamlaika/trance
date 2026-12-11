
/**
 * Client
**/

import * as runtime from './runtime/client.js';
import $Types = runtime.Types // general types
import $Public = runtime.Types.Public
import $Utils = runtime.Types.Utils
import $Extensions = runtime.Types.Extensions
import $Result = runtime.Types.Result

export type PrismaPromise<T> = $Public.PrismaPromise<T>


/**
 * Model user_sessions
 * 
 */
export type user_sessions = $Result.DefaultSelection<Prisma.$user_sessionsPayload>
/**
 * Model email_verification_codes
 * 
 */
export type email_verification_codes = $Result.DefaultSelection<Prisma.$email_verification_codesPayload>
/**
 * Model users
 * 
 */
export type users = $Result.DefaultSelection<Prisma.$usersPayload>
/**
 * Model Prodcast
 * 
 */
export type Prodcast = $Result.DefaultSelection<Prisma.$ProdcastPayload>
/**
 * Model friendships
 * 
 */
export type friendships = $Result.DefaultSelection<Prisma.$friendshipsPayload>

/**
 * Enums
 */
export namespace $Enums {
  export const friendship_status: {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
};

export type friendship_status = (typeof friendship_status)[keyof typeof friendship_status]

}

export type friendship_status = $Enums.friendship_status

export const friendship_status: typeof $Enums.friendship_status

/**
 * ##  Prisma Client ʲˢ
 *
 * Type-safe database client for TypeScript & Node.js
 * @example
 * ```
 * const prisma = new PrismaClient({
 *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
 * })
 * // Fetch zero or more User_sessions
 * const user_sessions = await prisma.user_sessions.findMany()
 * ```
 *
 *
 * Read more in our [docs](https://pris.ly/d/client).
 */
export class PrismaClient<
  ClientOptions extends Prisma.PrismaClientOptions = Prisma.PrismaClientOptions,
  const U = 'log' extends keyof ClientOptions ? ClientOptions['log'] extends Array<Prisma.LogLevel | Prisma.LogDefinition> ? Prisma.GetEvents<ClientOptions['log']> : never : never,
  ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs
> {
  [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['other'] }

    /**
   * ##  Prisma Client ʲˢ
   *
   * Type-safe database client for TypeScript & Node.js
   * @example
   * ```
   * const prisma = new PrismaClient({
   *   adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
   * })
   * // Fetch zero or more User_sessions
   * const user_sessions = await prisma.user_sessions.findMany()
   * ```
   *
   *
   * Read more in our [docs](https://pris.ly/d/client).
   */

  constructor(optionsArg ?: Prisma.PrismaClientConstructorArgs<ClientOptions>);
  $on<V extends U>(eventType: V, callback: (event: V extends 'query' ? Prisma.QueryEvent : Prisma.LogEvent) => void): PrismaClient;

  /**
   * Connect with the database
   */
  $connect(): $Utils.JsPromise<void>;

  /**
   * Disconnect from the database
   */
  $disconnect(): $Utils.JsPromise<void>;

/**
   * Executes a prepared raw query and returns the number of affected rows.
   * @example
   * ```
   * const result = await prisma.$executeRaw`UPDATE User SET cool = ${true} WHERE email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $executeRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Executes a raw query and returns the number of affected rows.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$executeRawUnsafe('UPDATE User SET cool = $1 WHERE email = $2 ;', true, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $executeRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<number>;

  /**
   * Performs a prepared raw query and returns the `SELECT` data.
   * @example
   * ```
   * const result = await prisma.$queryRaw`SELECT * FROM User WHERE id = ${1} OR email = ${'user@email.com'};`
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $queryRaw<T = unknown>(query: TemplateStringsArray | Prisma.Sql, ...values: any[]): Prisma.PrismaPromise<T>;

  /**
   * Performs a raw query and returns the `SELECT` data.
   * Susceptible to SQL injections, see documentation.
   * @example
   * ```
   * const result = await prisma.$queryRawUnsafe('SELECT * FROM User WHERE id = $1 OR email = $2;', 1, 'user@email.com')
   * ```
   *
   * Read more in our [docs](https://pris.ly/d/raw-queries).
   */
  $queryRawUnsafe<T = unknown>(query: string, ...values: any[]): Prisma.PrismaPromise<T>;


  /**
   * Allows the running of a sequence of read/write operations that are guaranteed to either succeed or fail as a whole.
   * @example
   * ```
   * const [george, bob, alice] = await prisma.$transaction([
   *   prisma.user.create({ data: { name: 'George' } }),
   *   prisma.user.create({ data: { name: 'Bob' } }),
   *   prisma.user.create({ data: { name: 'Alice' } }),
   * ])
   * ```
   * 
   * Read more in our [docs](https://www.prisma.io/docs/orm/prisma-client/queries/transactions).
   */
  $transaction<P extends Prisma.PrismaPromise<any>[]>(arg: [...P], options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<runtime.Types.Utils.UnwrapTuple<P>>

  $transaction<R>(fn: (prisma: Omit<PrismaClient, runtime.ITXClientDenyList>) => $Utils.JsPromise<R>, options?: { maxWait?: number, timeout?: number, isolationLevel?: Prisma.TransactionIsolationLevel }): $Utils.JsPromise<R>

  $extends: $Extensions.ExtendsHook<"extends", Prisma.TypeMapCb<ClientOptions>, ExtArgs, $Utils.Call<Prisma.TypeMapCb<ClientOptions>, {
    extArgs: ExtArgs
  }>>

      /**
   * `prisma.user_sessions`: Exposes CRUD operations for the **user_sessions** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more User_sessions
    * const user_sessions = await prisma.user_sessions.findMany()
    * ```
    */
  get user_sessions(): Prisma.user_sessionsDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.email_verification_codes`: Exposes CRUD operations for the **email_verification_codes** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Email_verification_codes
    * const email_verification_codes = await prisma.email_verification_codes.findMany()
    * ```
    */
  get email_verification_codes(): Prisma.email_verification_codesDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.users`: Exposes CRUD operations for the **users** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Users
    * const users = await prisma.users.findMany()
    * ```
    */
  get users(): Prisma.usersDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.prodcast`: Exposes CRUD operations for the **Prodcast** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Prodcasts
    * const prodcasts = await prisma.prodcast.findMany()
    * ```
    */
  get prodcast(): Prisma.ProdcastDelegate<ExtArgs, ClientOptions>;

  /**
   * `prisma.friendships`: Exposes CRUD operations for the **friendships** model.
    * Example usage:
    * ```ts
    * // Fetch zero or more Friendships
    * const friendships = await prisma.friendships.findMany()
    * ```
    */
  get friendships(): Prisma.friendshipsDelegate<ExtArgs, ClientOptions>;
}

export namespace Prisma {
  export import DMMF = runtime.DMMF

  export type PrismaPromise<T> = $Public.PrismaPromise<T>

  /**
   * Validator
   */
  export import validator = runtime.Public.validator

  /**
   * Prisma Errors
   */
  export import PrismaClientKnownRequestError = runtime.PrismaClientKnownRequestError
  export import PrismaClientUnknownRequestError = runtime.PrismaClientUnknownRequestError
  export import PrismaClientRustPanicError = runtime.PrismaClientRustPanicError
  export import PrismaClientInitializationError = runtime.PrismaClientInitializationError
  export import PrismaClientValidationError = runtime.PrismaClientValidationError

  /**
   * Re-export of sql-template-tag
   */
  export import sql = runtime.sqltag
  export import empty = runtime.empty
  export import join = runtime.join
  export import raw = runtime.raw
  export import Sql = runtime.Sql



  /**
   * Decimal.js
   */
  export import Decimal = runtime.Decimal

  export type DecimalJsLike = runtime.DecimalJsLike

  /**
  * Extensions
  */
  export import Extension = $Extensions.UserArgs
  export import getExtensionContext = runtime.Extensions.getExtensionContext
  export import Args = $Public.Args
  export import Payload = $Public.Payload
  export import Result = $Public.Result
  export import Exact = $Public.Exact

  /**
   * Prisma Client JS version: 7.10.0
   * Query Engine version: 0edf323efd1d98336f3f0a68684b56f689b900d3
   */
  export type PrismaVersion = {
    client: string
    engine: string
  }

  export const prismaVersion: PrismaVersion

  /**
   * Utility Types
   */


  export import Bytes = runtime.Bytes
  export import JsonObject = runtime.JsonObject
  export import JsonArray = runtime.JsonArray
  export import JsonValue = runtime.JsonValue
  export import InputJsonObject = runtime.InputJsonObject
  export import InputJsonArray = runtime.InputJsonArray
  export import InputJsonValue = runtime.InputJsonValue

  /**
   * Types of the values used to represent different kinds of `null` values when working with JSON fields.
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  namespace NullTypes {
    /**
    * Type of `Prisma.DbNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.DbNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class DbNull {
      private DbNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.JsonNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.JsonNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class JsonNull {
      private JsonNull: never
      private constructor()
    }

    /**
    * Type of `Prisma.AnyNull`.
    *
    * You cannot use other instances of this class. Please use the `Prisma.AnyNull` value.
    *
    * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
    */
    class AnyNull {
      private AnyNull: never
      private constructor()
    }
  }

  /**
   * Helper for filtering JSON entries that have `null` on the database (empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const DbNull: NullTypes.DbNull

  /**
   * Helper for filtering JSON entries that have JSON `null` values (not empty on the db)
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const JsonNull: NullTypes.JsonNull

  /**
   * Helper for filtering JSON entries that are `Prisma.DbNull` or `Prisma.JsonNull`
   *
   * @see https://www.prisma.io/docs/concepts/components/prisma-client/working-with-fields/working-with-json-fields#filtering-on-a-json-field
   */
  export const AnyNull: NullTypes.AnyNull

  type SelectAndInclude = {
    select: any
    include: any
  }

  type SelectAndOmit = {
    select: any
    omit: any
  }

  /**
   * Get the type of the value, that the Promise holds.
   */
  export type PromiseType<T extends PromiseLike<any>> = T extends PromiseLike<infer U> ? U : T;

  /**
   * Get the return type of a function which returns a Promise.
   */
  export type PromiseReturnType<T extends (...args: any) => $Utils.JsPromise<any>> = PromiseType<ReturnType<T>>

  /**
   * From T, pick a set of properties whose keys are in the union K
   */
  type Prisma__Pick<T, K extends keyof T> = {
      [P in K]: T[P];
  };


  export type Enumerable<T> = T | Array<T>;

  export type RequiredKeys<T> = {
    [K in keyof T]-?: {} extends Prisma__Pick<T, K> ? never : K
  }[keyof T]

  export type TruthyKeys<T> = keyof {
    [K in keyof T as T[K] extends false | undefined | null ? never : K]: K
  }

  export type TrueKeys<T> = TruthyKeys<Prisma__Pick<T, RequiredKeys<T>>>

  /**
   * Subset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection
   */
  export type Subset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never;
  };

  /**
   * Resolved type of the argument passed to the `PrismaClient` constructor.
   *
   * When called without a narrower options type (the common case), this resolves
   * to `PrismaClientOptions` directly, which produces a clear TypeScript error
   * message (`not assignable to parameter of type 'PrismaClientOptions'`) when
   * the argument is missing or incomplete. When the user supplies a narrower
   * options type (e.g. via a literal), it falls back to `Subset` to keep
   * filtering out unknown properties.
   */
  export type PrismaClientConstructorArgs<Options extends PrismaClientOptions> =
    [PrismaClientOptions] extends [Options] ? PrismaClientOptions : Subset<Options, PrismaClientOptions>;

  /**
   * SelectSubset
   * @desc From `T` pick properties that exist in `U`. Simple version of Intersection.
   * Additionally, it validates, if both select and include are present. If the case, it errors.
   */
  export type SelectSubset<T, U> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    (T extends SelectAndInclude
      ? 'Please either choose `select` or `include`.'
      : T extends SelectAndOmit
        ? 'Please either choose `select` or `omit`.'
        : {})

  /**
   * Subset + Intersection
   * @desc From `T` pick properties that exist in `U` and intersect `K`
   */
  export type SubsetIntersection<T, U, K> = {
    [key in keyof T]: key extends keyof U ? T[key] : never
  } &
    K

  type Without<T, U> = { [P in Exclude<keyof T, keyof U>]?: never };

  /**
   * XOR is needed to have a real mutually exclusive union type
   * https://stackoverflow.com/questions/42123407/does-typescript-support-mutually-exclusive-types
   */
  type XOR<T, U> =
    T extends object ?
    U extends object ?
      ((Without<T, U> & U) | (Without<U, T> & T)) & object
    : U : T


  /**
   * Is T a Record?
   */
  type IsObject<T extends any> = T extends Array<any>
  ? False
  : T extends Date
  ? False
  : T extends Uint8Array
  ? False
  : T extends BigInt
  ? False
  : T extends object
  ? True
  : False


  /**
   * If it's T[], return T
   */
  export type UnEnumerate<T extends unknown> = T extends Array<infer U> ? U : T

  /**
   * From ts-toolbelt
   */

  type __Either<O extends object, K extends Key> = Omit<O, K> &
    {
      // Merge all but K
      [P in K]: Prisma__Pick<O, P & keyof O> // With K possibilities
    }[K]

  type EitherStrict<O extends object, K extends Key> = Strict<__Either<O, K>>

  type EitherLoose<O extends object, K extends Key> = ComputeRaw<__Either<O, K>>

  type _Either<
    O extends object,
    K extends Key,
    strict extends Boolean
  > = {
    1: EitherStrict<O, K>
    0: EitherLoose<O, K>
  }[strict]

  type Either<
    O extends object,
    K extends Key,
    strict extends Boolean = 1
  > = O extends unknown ? _Either<O, K, strict> : never

  export type Union = any

  type PatchUndefined<O extends object, O1 extends object> = {
    [K in keyof O]: O[K] extends undefined ? At<O1, K> : O[K]
  } & {}

  /** Helper Types for "Merge" **/
  export type IntersectOf<U extends Union> = (
    U extends unknown ? (k: U) => void : never
  ) extends (k: infer I) => void
    ? I
    : never

  export type Overwrite<O extends object, O1 extends object> = {
      [K in keyof O]: K extends keyof O1 ? O1[K] : O[K];
  } & {};

  type _Merge<U extends object> = IntersectOf<Overwrite<U, {
      [K in keyof U]-?: At<U, K>;
  }>>;

  type Key = string | number | symbol;
  type AtBasic<O extends object, K extends Key> = K extends keyof O ? O[K] : never;
  type AtStrict<O extends object, K extends Key> = O[K & keyof O];
  type AtLoose<O extends object, K extends Key> = O extends unknown ? AtStrict<O, K> : never;
  export type At<O extends object, K extends Key, strict extends Boolean = 1> = {
      1: AtStrict<O, K>;
      0: AtLoose<O, K>;
  }[strict];

  export type ComputeRaw<A extends any> = A extends Function ? A : {
    [K in keyof A]: A[K];
  } & {};

  export type OptionalFlat<O> = {
    [K in keyof O]?: O[K];
  } & {};

  type _Record<K extends keyof any, T> = {
    [P in K]: T;
  };

  // cause typescript not to expand types and preserve names
  type NoExpand<T> = T extends unknown ? T : never;

  // this type assumes the passed object is entirely optional
  type AtLeast<O extends object, K extends string> = NoExpand<
    O extends unknown
    ? | (K extends keyof O ? { [P in K]: O[P] } & O : O)
      | {[P in keyof O as P extends K ? P : never]-?: O[P]} & O
    : never>;

  type _Strict<U, _U = U> = U extends unknown ? U & OptionalFlat<_Record<Exclude<Keys<_U>, keyof U>, never>> : never;

  export type Strict<U extends object> = ComputeRaw<_Strict<U>>;
  /** End Helper Types for "Merge" **/

  export type Merge<U extends object> = ComputeRaw<_Merge<Strict<U>>>;

  /**
  A [[Boolean]]
  */
  export type Boolean = True | False

  // /**
  // 1
  // */
  export type True = 1

  /**
  0
  */
  export type False = 0

  export type Not<B extends Boolean> = {
    0: 1
    1: 0
  }[B]

  export type Extends<A1 extends any, A2 extends any> = [A1] extends [never]
    ? 0 // anything `never` is false
    : A1 extends A2
    ? 1
    : 0

  export type Has<U extends Union, U1 extends Union> = Not<
    Extends<Exclude<U1, U>, U1>
  >

  export type Or<B1 extends Boolean, B2 extends Boolean> = {
    0: {
      0: 0
      1: 1
    }
    1: {
      0: 1
      1: 1
    }
  }[B1][B2]

  export type Keys<U extends Union> = U extends unknown ? keyof U : never

  type Cast<A, B> = A extends B ? A : B;

  export const type: unique symbol;



  /**
   * Used by group by
   */

  export type GetScalarType<T, O> = O extends object ? {
    [P in keyof T]: P extends keyof O
      ? O[P]
      : never
  } : never

  type FieldPaths<
    T,
    U = Omit<T, '_avg' | '_sum' | '_count' | '_min' | '_max'>
  > = IsObject<T> extends True ? U : T

  type GetHavingFields<T> = {
    [K in keyof T]: Or<
      Or<Extends<'OR', K>, Extends<'AND', K>>,
      Extends<'NOT', K>
    > extends True
      ? // infer is only needed to not hit TS limit
        // based on the brilliant idea of Pierre-Antoine Mills
        // https://github.com/microsoft/TypeScript/issues/30188#issuecomment-478938437
        T[K] extends infer TK
        ? GetHavingFields<UnEnumerate<TK> extends object ? Merge<UnEnumerate<TK>> : never>
        : never
      : {} extends FieldPaths<T[K]>
      ? never
      : K
  }[keyof T]

  /**
   * Convert tuple to union
   */
  type _TupleToUnion<T> = T extends (infer E)[] ? E : never
  type TupleToUnion<K extends readonly any[]> = _TupleToUnion<K>
  type MaybeTupleToUnion<T> = T extends any[] ? TupleToUnion<T> : T

  /**
   * Like `Pick`, but additionally can also accept an array of keys
   */
  type PickEnumerable<T, K extends Enumerable<keyof T> | keyof T> = Prisma__Pick<T, MaybeTupleToUnion<K>>

  /**
   * Exclude all keys with underscores
   */
  type ExcludeUnderscoreKeys<T extends string> = T extends `_${string}` ? never : T


  export type FieldRef<Model, FieldType> = runtime.FieldRef<Model, FieldType>

  type FieldRefInputType<Model, FieldType> = Model extends never ? never : FieldRef<Model, FieldType>


  export const ModelName: {
    user_sessions: 'user_sessions',
    email_verification_codes: 'email_verification_codes',
    users: 'users',
    Prodcast: 'Prodcast',
    friendships: 'friendships'
  };

  export type ModelName = (typeof ModelName)[keyof typeof ModelName]



  interface TypeMapCb<ClientOptions = {}> extends $Utils.Fn<{extArgs: $Extensions.InternalArgs }, $Utils.Record<string, any>> {
    returns: Prisma.TypeMap<this['params']['extArgs'], ClientOptions extends { omit: infer OmitOptions } ? OmitOptions : {}>
  }

  export type TypeMap<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> = {
    globalOmitOptions: {
      omit: GlobalOmitOptions
    }
    meta: {
      modelProps: "user_sessions" | "email_verification_codes" | "users" | "prodcast" | "friendships"
      txIsolationLevel: Prisma.TransactionIsolationLevel
    }
    model: {
      user_sessions: {
        payload: Prisma.$user_sessionsPayload<ExtArgs>
        fields: Prisma.user_sessionsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.user_sessionsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.user_sessionsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>
          }
          findFirst: {
            args: Prisma.user_sessionsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.user_sessionsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>
          }
          findMany: {
            args: Prisma.user_sessionsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>[]
          }
          create: {
            args: Prisma.user_sessionsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>
          }
          createMany: {
            args: Prisma.user_sessionsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.user_sessionsCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>[]
          }
          delete: {
            args: Prisma.user_sessionsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>
          }
          update: {
            args: Prisma.user_sessionsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>
          }
          deleteMany: {
            args: Prisma.user_sessionsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.user_sessionsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.user_sessionsUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>[]
          }
          upsert: {
            args: Prisma.user_sessionsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$user_sessionsPayload>
          }
          aggregate: {
            args: Prisma.User_sessionsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUser_sessions>
          }
          groupBy: {
            args: Prisma.user_sessionsGroupByArgs<ExtArgs>
            result: $Utils.Optional<User_sessionsGroupByOutputType>[]
          }
          count: {
            args: Prisma.user_sessionsCountArgs<ExtArgs>
            result: $Utils.Optional<User_sessionsCountAggregateOutputType> | number
          }
        }
      }
      email_verification_codes: {
        payload: Prisma.$email_verification_codesPayload<ExtArgs>
        fields: Prisma.email_verification_codesFieldRefs
        operations: {
          findUnique: {
            args: Prisma.email_verification_codesFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.email_verification_codesFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>
          }
          findFirst: {
            args: Prisma.email_verification_codesFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.email_verification_codesFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>
          }
          findMany: {
            args: Prisma.email_verification_codesFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>[]
          }
          create: {
            args: Prisma.email_verification_codesCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>
          }
          createMany: {
            args: Prisma.email_verification_codesCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.email_verification_codesCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>[]
          }
          delete: {
            args: Prisma.email_verification_codesDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>
          }
          update: {
            args: Prisma.email_verification_codesUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>
          }
          deleteMany: {
            args: Prisma.email_verification_codesDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.email_verification_codesUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.email_verification_codesUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>[]
          }
          upsert: {
            args: Prisma.email_verification_codesUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$email_verification_codesPayload>
          }
          aggregate: {
            args: Prisma.Email_verification_codesAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateEmail_verification_codes>
          }
          groupBy: {
            args: Prisma.email_verification_codesGroupByArgs<ExtArgs>
            result: $Utils.Optional<Email_verification_codesGroupByOutputType>[]
          }
          count: {
            args: Prisma.email_verification_codesCountArgs<ExtArgs>
            result: $Utils.Optional<Email_verification_codesCountAggregateOutputType> | number
          }
        }
      }
      users: {
        payload: Prisma.$usersPayload<ExtArgs>
        fields: Prisma.usersFieldRefs
        operations: {
          findUnique: {
            args: Prisma.usersFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.usersFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>
          }
          findFirst: {
            args: Prisma.usersFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.usersFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>
          }
          findMany: {
            args: Prisma.usersFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>[]
          }
          create: {
            args: Prisma.usersCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>
          }
          createMany: {
            args: Prisma.usersCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.usersCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>[]
          }
          delete: {
            args: Prisma.usersDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>
          }
          update: {
            args: Prisma.usersUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>
          }
          deleteMany: {
            args: Prisma.usersDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.usersUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.usersUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>[]
          }
          upsert: {
            args: Prisma.usersUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$usersPayload>
          }
          aggregate: {
            args: Prisma.UsersAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateUsers>
          }
          groupBy: {
            args: Prisma.usersGroupByArgs<ExtArgs>
            result: $Utils.Optional<UsersGroupByOutputType>[]
          }
          count: {
            args: Prisma.usersCountArgs<ExtArgs>
            result: $Utils.Optional<UsersCountAggregateOutputType> | number
          }
        }
      }
      Prodcast: {
        payload: Prisma.$ProdcastPayload<ExtArgs>
        fields: Prisma.ProdcastFieldRefs
        operations: {
          findUnique: {
            args: Prisma.ProdcastFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.ProdcastFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>
          }
          findFirst: {
            args: Prisma.ProdcastFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.ProdcastFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>
          }
          findMany: {
            args: Prisma.ProdcastFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>[]
          }
          create: {
            args: Prisma.ProdcastCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>
          }
          createMany: {
            args: Prisma.ProdcastCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.ProdcastCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>[]
          }
          delete: {
            args: Prisma.ProdcastDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>
          }
          update: {
            args: Prisma.ProdcastUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>
          }
          deleteMany: {
            args: Prisma.ProdcastDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.ProdcastUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.ProdcastUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>[]
          }
          upsert: {
            args: Prisma.ProdcastUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$ProdcastPayload>
          }
          aggregate: {
            args: Prisma.ProdcastAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateProdcast>
          }
          groupBy: {
            args: Prisma.ProdcastGroupByArgs<ExtArgs>
            result: $Utils.Optional<ProdcastGroupByOutputType>[]
          }
          count: {
            args: Prisma.ProdcastCountArgs<ExtArgs>
            result: $Utils.Optional<ProdcastCountAggregateOutputType> | number
          }
        }
      }
      friendships: {
        payload: Prisma.$friendshipsPayload<ExtArgs>
        fields: Prisma.friendshipsFieldRefs
        operations: {
          findUnique: {
            args: Prisma.friendshipsFindUniqueArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload> | null
          }
          findUniqueOrThrow: {
            args: Prisma.friendshipsFindUniqueOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>
          }
          findFirst: {
            args: Prisma.friendshipsFindFirstArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload> | null
          }
          findFirstOrThrow: {
            args: Prisma.friendshipsFindFirstOrThrowArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>
          }
          findMany: {
            args: Prisma.friendshipsFindManyArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>[]
          }
          create: {
            args: Prisma.friendshipsCreateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>
          }
          createMany: {
            args: Prisma.friendshipsCreateManyArgs<ExtArgs>
            result: BatchPayload
          }
          createManyAndReturn: {
            args: Prisma.friendshipsCreateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>[]
          }
          delete: {
            args: Prisma.friendshipsDeleteArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>
          }
          update: {
            args: Prisma.friendshipsUpdateArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>
          }
          deleteMany: {
            args: Prisma.friendshipsDeleteManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateMany: {
            args: Prisma.friendshipsUpdateManyArgs<ExtArgs>
            result: BatchPayload
          }
          updateManyAndReturn: {
            args: Prisma.friendshipsUpdateManyAndReturnArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>[]
          }
          upsert: {
            args: Prisma.friendshipsUpsertArgs<ExtArgs>
            result: $Utils.PayloadToResult<Prisma.$friendshipsPayload>
          }
          aggregate: {
            args: Prisma.FriendshipsAggregateArgs<ExtArgs>
            result: $Utils.Optional<AggregateFriendships>
          }
          groupBy: {
            args: Prisma.friendshipsGroupByArgs<ExtArgs>
            result: $Utils.Optional<FriendshipsGroupByOutputType>[]
          }
          count: {
            args: Prisma.friendshipsCountArgs<ExtArgs>
            result: $Utils.Optional<FriendshipsCountAggregateOutputType> | number
          }
        }
      }
    }
  } & {
    other: {
      payload: any
      operations: {
        $executeRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $executeRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
        $queryRaw: {
          args: [query: TemplateStringsArray | Prisma.Sql, ...values: any[]],
          result: any
        }
        $queryRawUnsafe: {
          args: [query: string, ...values: any[]],
          result: any
        }
      }
    }
  }
  export const defineExtension: $Extensions.ExtendsHook<"define", Prisma.TypeMapCb, $Extensions.DefaultArgs>
  export type DefaultPrismaClient = PrismaClient
  export type ErrorFormat = 'pretty' | 'colorless' | 'minimal'
  export interface PrismaClientOptions {
    /**
     * @default "colorless"
     */
    errorFormat?: ErrorFormat
    /**
     * @example
     * ```
     * // Shorthand for `emit: 'stdout'`
     * log: ['query', 'info', 'warn', 'error']
     * 
     * // Emit as events only
     * log: [
     *   { emit: 'event', level: 'query' },
     *   { emit: 'event', level: 'info' },
     *   { emit: 'event', level: 'warn' }
     *   { emit: 'event', level: 'error' }
     * ]
     * 
     * / Emit as events and log to stdout
     * og: [
     *  { emit: 'stdout', level: 'query' },
     *  { emit: 'stdout', level: 'info' },
     *  { emit: 'stdout', level: 'warn' }
     *  { emit: 'stdout', level: 'error' }
     * 
     * ```
     * Read more in our [docs](https://pris.ly/d/logging).
     */
    log?: (LogLevel | LogDefinition)[]
    /**
     * The default values for transactionOptions
     * maxWait ?= 2000
     * timeout ?= 5000
     */
    transactionOptions?: {
      maxWait?: number
      timeout?: number
      isolationLevel?: Prisma.TransactionIsolationLevel
    }
    /**
     * A driver adapter that PrismaClient uses to connect to your database, such as the ones provided by `@prisma/adapter-pg`, `@prisma/adapter-libsql`, `@prisma/adapter-planetscale`, etc.
     * 
     * A driver adapter is **required** unless you connect to your database through Prisma Accelerate (in which case use `accelerateUrl` instead).
     * 
     * Learn more: https://pris.ly/d/driver-adapters
     * 
     * @example
     * ```ts
     * import { PrismaPg } from '@prisma/adapter-pg'
     * import { PrismaClient } from './generated/prisma/client'
     * 
     * const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
     * const prisma = new PrismaClient({ adapter })
     * ```
     */
    adapter?: runtime.SqlDriverAdapterFactory
    /**
     * The Prisma Accelerate connection URL. Use this option to connect to your database through Prisma Accelerate instead of using a driver adapter to connect directly.
     * 
     * Learn more: https://pris.ly/d/accelerate
     */
    accelerateUrl?: string
    /**
     * Global configuration for omitting model fields by default.
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   omit: {
     *     user: {
     *       password: true
     *     }
     *   }
     * })
     * ```
     */
    omit?: Prisma.GlobalOmitConfig
    /**
     * SQL commenter plugins that add metadata to SQL queries as comments.
     * Comments follow the sqlcommenter format: https://google.github.io/sqlcommenter/
     * 
     * @example
     * ```
     * const prisma = new PrismaClient({
     *   adapter,
     *   comments: [
     *     traceContext(),
     *     queryInsights(),
     *   ],
     * })
     * ```
     */
    comments?: runtime.SqlCommenterPlugin[]
  }
  export type GlobalOmitConfig = {
    user_sessions?: user_sessionsOmit
    email_verification_codes?: email_verification_codesOmit
    users?: usersOmit
    prodcast?: ProdcastOmit
    friendships?: friendshipsOmit
  }

  /* Types for Logging */
  export type LogLevel = 'info' | 'query' | 'warn' | 'error'
  export type LogDefinition = {
    level: LogLevel
    emit: 'stdout' | 'event'
  }

  export type CheckIsLogLevel<T> = T extends LogLevel ? T : never;

  export type GetLogType<T> = CheckIsLogLevel<
    T extends LogDefinition ? T['level'] : T
  >;

  export type GetEvents<T extends any[]> = T extends Array<LogLevel | LogDefinition>
    ? GetLogType<T[number]>
    : never;

  export type QueryEvent = {
    timestamp: Date
    query: string
    params: string
    duration: number
    target: string
  }

  export type LogEvent = {
    timestamp: Date
    message: string
    target: string
  }
  /* End Types for Logging */


  export type PrismaAction =
    | 'findUnique'
    | 'findUniqueOrThrow'
    | 'findMany'
    | 'findFirst'
    | 'findFirstOrThrow'
    | 'create'
    | 'createMany'
    | 'createManyAndReturn'
    | 'update'
    | 'updateMany'
    | 'updateManyAndReturn'
    | 'upsert'
    | 'delete'
    | 'deleteMany'
    | 'executeRaw'
    | 'queryRaw'
    | 'aggregate'
    | 'count'
    | 'runCommandRaw'
    | 'findRaw'
    | 'groupBy'

  // tested in getLogLevel.test.ts
  export function getLogLevel(log: Array<LogLevel | LogDefinition>): LogLevel | undefined;

  /**
   * `PrismaClient` proxy available in interactive transactions.
   */
  export type TransactionClient = Omit<Prisma.DefaultPrismaClient, runtime.ITXClientDenyList>

  export type Datasource = {
    url?: string
  }

  /**
   * Count Types
   */


  /**
   * Count Type UsersCountOutputType
   */

  export type UsersCountOutputType = {
    user_sessions: number
    email_verification_codes: number
    sent_friend_requests: number
    received_friend_requests: number
  }

  export type UsersCountOutputTypeSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user_sessions?: boolean | UsersCountOutputTypeCountUser_sessionsArgs
    email_verification_codes?: boolean | UsersCountOutputTypeCountEmail_verification_codesArgs
    sent_friend_requests?: boolean | UsersCountOutputTypeCountSent_friend_requestsArgs
    received_friend_requests?: boolean | UsersCountOutputTypeCountReceived_friend_requestsArgs
  }

  // Custom InputTypes
  /**
   * UsersCountOutputType without action
   */
  export type UsersCountOutputTypeDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the UsersCountOutputType
     */
    select?: UsersCountOutputTypeSelect<ExtArgs> | null
  }

  /**
   * UsersCountOutputType without action
   */
  export type UsersCountOutputTypeCountUser_sessionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: user_sessionsWhereInput
  }

  /**
   * UsersCountOutputType without action
   */
  export type UsersCountOutputTypeCountEmail_verification_codesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: email_verification_codesWhereInput
  }

  /**
   * UsersCountOutputType without action
   */
  export type UsersCountOutputTypeCountSent_friend_requestsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: friendshipsWhereInput
  }

  /**
   * UsersCountOutputType without action
   */
  export type UsersCountOutputTypeCountReceived_friend_requestsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: friendshipsWhereInput
  }


  /**
   * Models
   */

  /**
   * Model user_sessions
   */

  export type AggregateUser_sessions = {
    _count: User_sessionsCountAggregateOutputType | null
    _avg: User_sessionsAvgAggregateOutputType | null
    _sum: User_sessionsSumAggregateOutputType | null
    _min: User_sessionsMinAggregateOutputType | null
    _max: User_sessionsMaxAggregateOutputType | null
  }

  export type User_sessionsAvgAggregateOutputType = {
    id: number | null
    user_id: number | null
  }

  export type User_sessionsSumAggregateOutputType = {
    id: number | null
    user_id: number | null
  }

  export type User_sessionsMinAggregateOutputType = {
    id: number | null
    user_id: number | null
    session_token: string | null
    expires_at: Date | null
    created_at: Date | null
  }

  export type User_sessionsMaxAggregateOutputType = {
    id: number | null
    user_id: number | null
    session_token: string | null
    expires_at: Date | null
    created_at: Date | null
  }

  export type User_sessionsCountAggregateOutputType = {
    id: number
    user_id: number
    session_token: number
    expires_at: number
    created_at: number
    _all: number
  }


  export type User_sessionsAvgAggregateInputType = {
    id?: true
    user_id?: true
  }

  export type User_sessionsSumAggregateInputType = {
    id?: true
    user_id?: true
  }

  export type User_sessionsMinAggregateInputType = {
    id?: true
    user_id?: true
    session_token?: true
    expires_at?: true
    created_at?: true
  }

  export type User_sessionsMaxAggregateInputType = {
    id?: true
    user_id?: true
    session_token?: true
    expires_at?: true
    created_at?: true
  }

  export type User_sessionsCountAggregateInputType = {
    id?: true
    user_id?: true
    session_token?: true
    expires_at?: true
    created_at?: true
    _all?: true
  }

  export type User_sessionsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which user_sessions to aggregate.
     */
    where?: user_sessionsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of user_sessions to fetch.
     */
    orderBy?: user_sessionsOrderByWithRelationInput | user_sessionsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: user_sessionsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` user_sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` user_sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned user_sessions
    **/
    _count?: true | User_sessionsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: User_sessionsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: User_sessionsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: User_sessionsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: User_sessionsMaxAggregateInputType
  }

  export type GetUser_sessionsAggregateType<T extends User_sessionsAggregateArgs> = {
        [P in keyof T & keyof AggregateUser_sessions]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUser_sessions[P]>
      : GetScalarType<T[P], AggregateUser_sessions[P]>
  }




  export type user_sessionsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: user_sessionsWhereInput
    orderBy?: user_sessionsOrderByWithAggregationInput | user_sessionsOrderByWithAggregationInput[]
    by: User_sessionsScalarFieldEnum[] | User_sessionsScalarFieldEnum
    having?: user_sessionsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: User_sessionsCountAggregateInputType | true
    _avg?: User_sessionsAvgAggregateInputType
    _sum?: User_sessionsSumAggregateInputType
    _min?: User_sessionsMinAggregateInputType
    _max?: User_sessionsMaxAggregateInputType
  }

  export type User_sessionsGroupByOutputType = {
    id: number
    user_id: number | null
    session_token: string
    expires_at: Date
    created_at: Date | null
    _count: User_sessionsCountAggregateOutputType | null
    _avg: User_sessionsAvgAggregateOutputType | null
    _sum: User_sessionsSumAggregateOutputType | null
    _min: User_sessionsMinAggregateOutputType | null
    _max: User_sessionsMaxAggregateOutputType | null
  }

  type GetUser_sessionsGroupByPayload<T extends user_sessionsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<User_sessionsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof User_sessionsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], User_sessionsGroupByOutputType[P]>
            : GetScalarType<T[P], User_sessionsGroupByOutputType[P]>
        }
      >
    >


  export type user_sessionsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    user_id?: boolean
    session_token?: boolean
    expires_at?: boolean
    created_at?: boolean
    users?: boolean | user_sessions$usersArgs<ExtArgs>
  }, ExtArgs["result"]["user_sessions"]>

  export type user_sessionsSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    user_id?: boolean
    session_token?: boolean
    expires_at?: boolean
    created_at?: boolean
    users?: boolean | user_sessions$usersArgs<ExtArgs>
  }, ExtArgs["result"]["user_sessions"]>

  export type user_sessionsSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    user_id?: boolean
    session_token?: boolean
    expires_at?: boolean
    created_at?: boolean
    users?: boolean | user_sessions$usersArgs<ExtArgs>
  }, ExtArgs["result"]["user_sessions"]>

  export type user_sessionsSelectScalar = {
    id?: boolean
    user_id?: boolean
    session_token?: boolean
    expires_at?: boolean
    created_at?: boolean
  }

  export type user_sessionsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "user_id" | "session_token" | "expires_at" | "created_at", ExtArgs["result"]["user_sessions"]>
  export type user_sessionsInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    users?: boolean | user_sessions$usersArgs<ExtArgs>
  }
  export type user_sessionsIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    users?: boolean | user_sessions$usersArgs<ExtArgs>
  }
  export type user_sessionsIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    users?: boolean | user_sessions$usersArgs<ExtArgs>
  }

  export type $user_sessionsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "user_sessions"
    objects: {
      users: Prisma.$usersPayload<ExtArgs> | null
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      user_id: number | null
      session_token: string
      expires_at: Date
      created_at: Date | null
    }, ExtArgs["result"]["user_sessions"]>
    composites: {}
  }

  type user_sessionsGetPayload<S extends boolean | null | undefined | user_sessionsDefaultArgs> = $Result.GetResult<Prisma.$user_sessionsPayload, S>

  type user_sessionsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<user_sessionsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: User_sessionsCountAggregateInputType | true
    }

  export interface user_sessionsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['user_sessions'], meta: { name: 'user_sessions' } }
    /**
     * Find zero or one User_sessions that matches the filter.
     * @param {user_sessionsFindUniqueArgs} args - Arguments to find a User_sessions
     * @example
     * // Get one User_sessions
     * const user_sessions = await prisma.user_sessions.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends user_sessionsFindUniqueArgs>(args: SelectSubset<T, user_sessionsFindUniqueArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one User_sessions that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {user_sessionsFindUniqueOrThrowArgs} args - Arguments to find a User_sessions
     * @example
     * // Get one User_sessions
     * const user_sessions = await prisma.user_sessions.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends user_sessionsFindUniqueOrThrowArgs>(args: SelectSubset<T, user_sessionsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User_sessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {user_sessionsFindFirstArgs} args - Arguments to find a User_sessions
     * @example
     * // Get one User_sessions
     * const user_sessions = await prisma.user_sessions.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends user_sessionsFindFirstArgs>(args?: SelectSubset<T, user_sessionsFindFirstArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first User_sessions that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {user_sessionsFindFirstOrThrowArgs} args - Arguments to find a User_sessions
     * @example
     * // Get one User_sessions
     * const user_sessions = await prisma.user_sessions.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends user_sessionsFindFirstOrThrowArgs>(args?: SelectSubset<T, user_sessionsFindFirstOrThrowArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more User_sessions that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {user_sessionsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all User_sessions
     * const user_sessions = await prisma.user_sessions.findMany()
     * 
     * // Get first 10 User_sessions
     * const user_sessions = await prisma.user_sessions.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const user_sessionsWithIdOnly = await prisma.user_sessions.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends user_sessionsFindManyArgs>(args?: SelectSubset<T, user_sessionsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a User_sessions.
     * @param {user_sessionsCreateArgs} args - Arguments to create a User_sessions.
     * @example
     * // Create one User_sessions
     * const User_sessions = await prisma.user_sessions.create({
     *   data: {
     *     // ... data to create a User_sessions
     *   }
     * })
     * 
     */
    create<T extends user_sessionsCreateArgs>(args: SelectSubset<T, user_sessionsCreateArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many User_sessions.
     * @param {user_sessionsCreateManyArgs} args - Arguments to create many User_sessions.
     * @example
     * // Create many User_sessions
     * const user_sessions = await prisma.user_sessions.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends user_sessionsCreateManyArgs>(args?: SelectSubset<T, user_sessionsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many User_sessions and returns the data saved in the database.
     * @param {user_sessionsCreateManyAndReturnArgs} args - Arguments to create many User_sessions.
     * @example
     * // Create many User_sessions
     * const user_sessions = await prisma.user_sessions.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many User_sessions and only return the `id`
     * const user_sessionsWithIdOnly = await prisma.user_sessions.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends user_sessionsCreateManyAndReturnArgs>(args?: SelectSubset<T, user_sessionsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a User_sessions.
     * @param {user_sessionsDeleteArgs} args - Arguments to delete one User_sessions.
     * @example
     * // Delete one User_sessions
     * const User_sessions = await prisma.user_sessions.delete({
     *   where: {
     *     // ... filter to delete one User_sessions
     *   }
     * })
     * 
     */
    delete<T extends user_sessionsDeleteArgs>(args: SelectSubset<T, user_sessionsDeleteArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one User_sessions.
     * @param {user_sessionsUpdateArgs} args - Arguments to update one User_sessions.
     * @example
     * // Update one User_sessions
     * const user_sessions = await prisma.user_sessions.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends user_sessionsUpdateArgs>(args: SelectSubset<T, user_sessionsUpdateArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more User_sessions.
     * @param {user_sessionsDeleteManyArgs} args - Arguments to filter User_sessions to delete.
     * @example
     * // Delete a few User_sessions
     * const { count } = await prisma.user_sessions.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends user_sessionsDeleteManyArgs>(args?: SelectSubset<T, user_sessionsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more User_sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {user_sessionsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many User_sessions
     * const user_sessions = await prisma.user_sessions.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends user_sessionsUpdateManyArgs>(args: SelectSubset<T, user_sessionsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more User_sessions and returns the data updated in the database.
     * @param {user_sessionsUpdateManyAndReturnArgs} args - Arguments to update many User_sessions.
     * @example
     * // Update many User_sessions
     * const user_sessions = await prisma.user_sessions.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more User_sessions and only return the `id`
     * const user_sessionsWithIdOnly = await prisma.user_sessions.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends user_sessionsUpdateManyAndReturnArgs>(args: SelectSubset<T, user_sessionsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one User_sessions.
     * @param {user_sessionsUpsertArgs} args - Arguments to update or create a User_sessions.
     * @example
     * // Update or create a User_sessions
     * const user_sessions = await prisma.user_sessions.upsert({
     *   create: {
     *     // ... data to create a User_sessions
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the User_sessions we want to update
     *   }
     * })
     */
    upsert<T extends user_sessionsUpsertArgs>(args: SelectSubset<T, user_sessionsUpsertArgs<ExtArgs>>): Prisma__user_sessionsClient<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of User_sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {user_sessionsCountArgs} args - Arguments to filter User_sessions to count.
     * @example
     * // Count the number of User_sessions
     * const count = await prisma.user_sessions.count({
     *   where: {
     *     // ... the filter for the User_sessions we want to count
     *   }
     * })
    **/
    count<T extends user_sessionsCountArgs>(
      args?: Subset<T, user_sessionsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], User_sessionsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a User_sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {User_sessionsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends User_sessionsAggregateArgs>(args: Subset<T, User_sessionsAggregateArgs>): Prisma.PrismaPromise<GetUser_sessionsAggregateType<T>>

    /**
     * Group by User_sessions.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {user_sessionsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends user_sessionsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: user_sessionsGroupByArgs['orderBy'] }
        : { orderBy?: user_sessionsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, user_sessionsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUser_sessionsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the user_sessions model
   */
  readonly fields: user_sessionsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for user_sessions.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__user_sessionsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    users<T extends user_sessions$usersArgs<ExtArgs> = {}>(args?: Subset<T, user_sessions$usersArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the user_sessions model
   */
  interface user_sessionsFieldRefs {
    readonly id: FieldRef<"user_sessions", 'Int'>
    readonly user_id: FieldRef<"user_sessions", 'Int'>
    readonly session_token: FieldRef<"user_sessions", 'String'>
    readonly expires_at: FieldRef<"user_sessions", 'DateTime'>
    readonly created_at: FieldRef<"user_sessions", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * user_sessions findUnique
   */
  export type user_sessionsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * Filter, which user_sessions to fetch.
     */
    where: user_sessionsWhereUniqueInput
  }

  /**
   * user_sessions findUniqueOrThrow
   */
  export type user_sessionsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * Filter, which user_sessions to fetch.
     */
    where: user_sessionsWhereUniqueInput
  }

  /**
   * user_sessions findFirst
   */
  export type user_sessionsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * Filter, which user_sessions to fetch.
     */
    where?: user_sessionsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of user_sessions to fetch.
     */
    orderBy?: user_sessionsOrderByWithRelationInput | user_sessionsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for user_sessions.
     */
    cursor?: user_sessionsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` user_sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` user_sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of user_sessions.
     */
    distinct?: User_sessionsScalarFieldEnum | User_sessionsScalarFieldEnum[]
  }

  /**
   * user_sessions findFirstOrThrow
   */
  export type user_sessionsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * Filter, which user_sessions to fetch.
     */
    where?: user_sessionsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of user_sessions to fetch.
     */
    orderBy?: user_sessionsOrderByWithRelationInput | user_sessionsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for user_sessions.
     */
    cursor?: user_sessionsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` user_sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` user_sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of user_sessions.
     */
    distinct?: User_sessionsScalarFieldEnum | User_sessionsScalarFieldEnum[]
  }

  /**
   * user_sessions findMany
   */
  export type user_sessionsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * Filter, which user_sessions to fetch.
     */
    where?: user_sessionsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of user_sessions to fetch.
     */
    orderBy?: user_sessionsOrderByWithRelationInput | user_sessionsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing user_sessions.
     */
    cursor?: user_sessionsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` user_sessions from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` user_sessions.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of user_sessions.
     */
    distinct?: User_sessionsScalarFieldEnum | User_sessionsScalarFieldEnum[]
  }

  /**
   * user_sessions create
   */
  export type user_sessionsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * The data needed to create a user_sessions.
     */
    data: XOR<user_sessionsCreateInput, user_sessionsUncheckedCreateInput>
  }

  /**
   * user_sessions createMany
   */
  export type user_sessionsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many user_sessions.
     */
    data: user_sessionsCreateManyInput | user_sessionsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * user_sessions createManyAndReturn
   */
  export type user_sessionsCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * The data used to create many user_sessions.
     */
    data: user_sessionsCreateManyInput | user_sessionsCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * user_sessions update
   */
  export type user_sessionsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * The data needed to update a user_sessions.
     */
    data: XOR<user_sessionsUpdateInput, user_sessionsUncheckedUpdateInput>
    /**
     * Choose, which user_sessions to update.
     */
    where: user_sessionsWhereUniqueInput
  }

  /**
   * user_sessions updateMany
   */
  export type user_sessionsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update user_sessions.
     */
    data: XOR<user_sessionsUpdateManyMutationInput, user_sessionsUncheckedUpdateManyInput>
    /**
     * Filter which user_sessions to update
     */
    where?: user_sessionsWhereInput
    /**
     * Limit how many user_sessions to update.
     */
    limit?: number
  }

  /**
   * user_sessions updateManyAndReturn
   */
  export type user_sessionsUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * The data used to update user_sessions.
     */
    data: XOR<user_sessionsUpdateManyMutationInput, user_sessionsUncheckedUpdateManyInput>
    /**
     * Filter which user_sessions to update
     */
    where?: user_sessionsWhereInput
    /**
     * Limit how many user_sessions to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * user_sessions upsert
   */
  export type user_sessionsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * The filter to search for the user_sessions to update in case it exists.
     */
    where: user_sessionsWhereUniqueInput
    /**
     * In case the user_sessions found by the `where` argument doesn't exist, create a new user_sessions with this data.
     */
    create: XOR<user_sessionsCreateInput, user_sessionsUncheckedCreateInput>
    /**
     * In case the user_sessions was found with the provided `where` argument, update it with this data.
     */
    update: XOR<user_sessionsUpdateInput, user_sessionsUncheckedUpdateInput>
  }

  /**
   * user_sessions delete
   */
  export type user_sessionsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    /**
     * Filter which user_sessions to delete.
     */
    where: user_sessionsWhereUniqueInput
  }

  /**
   * user_sessions deleteMany
   */
  export type user_sessionsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which user_sessions to delete
     */
    where?: user_sessionsWhereInput
    /**
     * Limit how many user_sessions to delete.
     */
    limit?: number
  }

  /**
   * user_sessions.users
   */
  export type user_sessions$usersArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    where?: usersWhereInput
  }

  /**
   * user_sessions without action
   */
  export type user_sessionsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
  }


  /**
   * Model email_verification_codes
   */

  export type AggregateEmail_verification_codes = {
    _count: Email_verification_codesCountAggregateOutputType | null
    _avg: Email_verification_codesAvgAggregateOutputType | null
    _sum: Email_verification_codesSumAggregateOutputType | null
    _min: Email_verification_codesMinAggregateOutputType | null
    _max: Email_verification_codesMaxAggregateOutputType | null
  }

  export type Email_verification_codesAvgAggregateOutputType = {
    id: number | null
    user_id: number | null
    attempts: number | null
  }

  export type Email_verification_codesSumAggregateOutputType = {
    id: number | null
    user_id: number | null
    attempts: number | null
  }

  export type Email_verification_codesMinAggregateOutputType = {
    id: number | null
    user_id: number | null
    code_hash: string | null
    expires_at: Date | null
    created_at: Date | null
    used: boolean | null
    attempts: number | null
  }

  export type Email_verification_codesMaxAggregateOutputType = {
    id: number | null
    user_id: number | null
    code_hash: string | null
    expires_at: Date | null
    created_at: Date | null
    used: boolean | null
    attempts: number | null
  }

  export type Email_verification_codesCountAggregateOutputType = {
    id: number
    user_id: number
    code_hash: number
    expires_at: number
    created_at: number
    used: number
    attempts: number
    _all: number
  }


  export type Email_verification_codesAvgAggregateInputType = {
    id?: true
    user_id?: true
    attempts?: true
  }

  export type Email_verification_codesSumAggregateInputType = {
    id?: true
    user_id?: true
    attempts?: true
  }

  export type Email_verification_codesMinAggregateInputType = {
    id?: true
    user_id?: true
    code_hash?: true
    expires_at?: true
    created_at?: true
    used?: true
    attempts?: true
  }

  export type Email_verification_codesMaxAggregateInputType = {
    id?: true
    user_id?: true
    code_hash?: true
    expires_at?: true
    created_at?: true
    used?: true
    attempts?: true
  }

  export type Email_verification_codesCountAggregateInputType = {
    id?: true
    user_id?: true
    code_hash?: true
    expires_at?: true
    created_at?: true
    used?: true
    attempts?: true
    _all?: true
  }

  export type Email_verification_codesAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which email_verification_codes to aggregate.
     */
    where?: email_verification_codesWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of email_verification_codes to fetch.
     */
    orderBy?: email_verification_codesOrderByWithRelationInput | email_verification_codesOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: email_verification_codesWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` email_verification_codes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` email_verification_codes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned email_verification_codes
    **/
    _count?: true | Email_verification_codesCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: Email_verification_codesAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: Email_verification_codesSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: Email_verification_codesMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: Email_verification_codesMaxAggregateInputType
  }

  export type GetEmail_verification_codesAggregateType<T extends Email_verification_codesAggregateArgs> = {
        [P in keyof T & keyof AggregateEmail_verification_codes]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateEmail_verification_codes[P]>
      : GetScalarType<T[P], AggregateEmail_verification_codes[P]>
  }




  export type email_verification_codesGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: email_verification_codesWhereInput
    orderBy?: email_verification_codesOrderByWithAggregationInput | email_verification_codesOrderByWithAggregationInput[]
    by: Email_verification_codesScalarFieldEnum[] | Email_verification_codesScalarFieldEnum
    having?: email_verification_codesScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: Email_verification_codesCountAggregateInputType | true
    _avg?: Email_verification_codesAvgAggregateInputType
    _sum?: Email_verification_codesSumAggregateInputType
    _min?: Email_verification_codesMinAggregateInputType
    _max?: Email_verification_codesMaxAggregateInputType
  }

  export type Email_verification_codesGroupByOutputType = {
    id: number
    user_id: number
    code_hash: string
    expires_at: Date
    created_at: Date
    used: boolean
    attempts: number
    _count: Email_verification_codesCountAggregateOutputType | null
    _avg: Email_verification_codesAvgAggregateOutputType | null
    _sum: Email_verification_codesSumAggregateOutputType | null
    _min: Email_verification_codesMinAggregateOutputType | null
    _max: Email_verification_codesMaxAggregateOutputType | null
  }

  type GetEmail_verification_codesGroupByPayload<T extends email_verification_codesGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<Email_verification_codesGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof Email_verification_codesGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], Email_verification_codesGroupByOutputType[P]>
            : GetScalarType<T[P], Email_verification_codesGroupByOutputType[P]>
        }
      >
    >


  export type email_verification_codesSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    user_id?: boolean
    code_hash?: boolean
    expires_at?: boolean
    created_at?: boolean
    used?: boolean
    attempts?: boolean
    user?: boolean | usersDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["email_verification_codes"]>

  export type email_verification_codesSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    user_id?: boolean
    code_hash?: boolean
    expires_at?: boolean
    created_at?: boolean
    used?: boolean
    attempts?: boolean
    user?: boolean | usersDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["email_verification_codes"]>

  export type email_verification_codesSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    user_id?: boolean
    code_hash?: boolean
    expires_at?: boolean
    created_at?: boolean
    used?: boolean
    attempts?: boolean
    user?: boolean | usersDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["email_verification_codes"]>

  export type email_verification_codesSelectScalar = {
    id?: boolean
    user_id?: boolean
    code_hash?: boolean
    expires_at?: boolean
    created_at?: boolean
    used?: boolean
    attempts?: boolean
  }

  export type email_verification_codesOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "user_id" | "code_hash" | "expires_at" | "created_at" | "used" | "attempts", ExtArgs["result"]["email_verification_codes"]>
  export type email_verification_codesInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | usersDefaultArgs<ExtArgs>
  }
  export type email_verification_codesIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | usersDefaultArgs<ExtArgs>
  }
  export type email_verification_codesIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user?: boolean | usersDefaultArgs<ExtArgs>
  }

  export type $email_verification_codesPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "email_verification_codes"
    objects: {
      user: Prisma.$usersPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      user_id: number
      code_hash: string
      expires_at: Date
      created_at: Date
      used: boolean
      attempts: number
    }, ExtArgs["result"]["email_verification_codes"]>
    composites: {}
  }

  type email_verification_codesGetPayload<S extends boolean | null | undefined | email_verification_codesDefaultArgs> = $Result.GetResult<Prisma.$email_verification_codesPayload, S>

  type email_verification_codesCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<email_verification_codesFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: Email_verification_codesCountAggregateInputType | true
    }

  export interface email_verification_codesDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['email_verification_codes'], meta: { name: 'email_verification_codes' } }
    /**
     * Find zero or one Email_verification_codes that matches the filter.
     * @param {email_verification_codesFindUniqueArgs} args - Arguments to find a Email_verification_codes
     * @example
     * // Get one Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends email_verification_codesFindUniqueArgs>(args: SelectSubset<T, email_verification_codesFindUniqueArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Email_verification_codes that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {email_verification_codesFindUniqueOrThrowArgs} args - Arguments to find a Email_verification_codes
     * @example
     * // Get one Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends email_verification_codesFindUniqueOrThrowArgs>(args: SelectSubset<T, email_verification_codesFindUniqueOrThrowArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Email_verification_codes that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {email_verification_codesFindFirstArgs} args - Arguments to find a Email_verification_codes
     * @example
     * // Get one Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends email_verification_codesFindFirstArgs>(args?: SelectSubset<T, email_verification_codesFindFirstArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Email_verification_codes that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {email_verification_codesFindFirstOrThrowArgs} args - Arguments to find a Email_verification_codes
     * @example
     * // Get one Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends email_verification_codesFindFirstOrThrowArgs>(args?: SelectSubset<T, email_verification_codesFindFirstOrThrowArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Email_verification_codes that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {email_verification_codesFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.findMany()
     * 
     * // Get first 10 Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const email_verification_codesWithIdOnly = await prisma.email_verification_codes.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends email_verification_codesFindManyArgs>(args?: SelectSubset<T, email_verification_codesFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Email_verification_codes.
     * @param {email_verification_codesCreateArgs} args - Arguments to create a Email_verification_codes.
     * @example
     * // Create one Email_verification_codes
     * const Email_verification_codes = await prisma.email_verification_codes.create({
     *   data: {
     *     // ... data to create a Email_verification_codes
     *   }
     * })
     * 
     */
    create<T extends email_verification_codesCreateArgs>(args: SelectSubset<T, email_verification_codesCreateArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Email_verification_codes.
     * @param {email_verification_codesCreateManyArgs} args - Arguments to create many Email_verification_codes.
     * @example
     * // Create many Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends email_verification_codesCreateManyArgs>(args?: SelectSubset<T, email_verification_codesCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Email_verification_codes and returns the data saved in the database.
     * @param {email_verification_codesCreateManyAndReturnArgs} args - Arguments to create many Email_verification_codes.
     * @example
     * // Create many Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Email_verification_codes and only return the `id`
     * const email_verification_codesWithIdOnly = await prisma.email_verification_codes.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends email_verification_codesCreateManyAndReturnArgs>(args?: SelectSubset<T, email_verification_codesCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Email_verification_codes.
     * @param {email_verification_codesDeleteArgs} args - Arguments to delete one Email_verification_codes.
     * @example
     * // Delete one Email_verification_codes
     * const Email_verification_codes = await prisma.email_verification_codes.delete({
     *   where: {
     *     // ... filter to delete one Email_verification_codes
     *   }
     * })
     * 
     */
    delete<T extends email_verification_codesDeleteArgs>(args: SelectSubset<T, email_verification_codesDeleteArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Email_verification_codes.
     * @param {email_verification_codesUpdateArgs} args - Arguments to update one Email_verification_codes.
     * @example
     * // Update one Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends email_verification_codesUpdateArgs>(args: SelectSubset<T, email_verification_codesUpdateArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Email_verification_codes.
     * @param {email_verification_codesDeleteManyArgs} args - Arguments to filter Email_verification_codes to delete.
     * @example
     * // Delete a few Email_verification_codes
     * const { count } = await prisma.email_verification_codes.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends email_verification_codesDeleteManyArgs>(args?: SelectSubset<T, email_verification_codesDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Email_verification_codes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {email_verification_codesUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends email_verification_codesUpdateManyArgs>(args: SelectSubset<T, email_verification_codesUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Email_verification_codes and returns the data updated in the database.
     * @param {email_verification_codesUpdateManyAndReturnArgs} args - Arguments to update many Email_verification_codes.
     * @example
     * // Update many Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Email_verification_codes and only return the `id`
     * const email_verification_codesWithIdOnly = await prisma.email_verification_codes.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends email_verification_codesUpdateManyAndReturnArgs>(args: SelectSubset<T, email_verification_codesUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Email_verification_codes.
     * @param {email_verification_codesUpsertArgs} args - Arguments to update or create a Email_verification_codes.
     * @example
     * // Update or create a Email_verification_codes
     * const email_verification_codes = await prisma.email_verification_codes.upsert({
     *   create: {
     *     // ... data to create a Email_verification_codes
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Email_verification_codes we want to update
     *   }
     * })
     */
    upsert<T extends email_verification_codesUpsertArgs>(args: SelectSubset<T, email_verification_codesUpsertArgs<ExtArgs>>): Prisma__email_verification_codesClient<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Email_verification_codes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {email_verification_codesCountArgs} args - Arguments to filter Email_verification_codes to count.
     * @example
     * // Count the number of Email_verification_codes
     * const count = await prisma.email_verification_codes.count({
     *   where: {
     *     // ... the filter for the Email_verification_codes we want to count
     *   }
     * })
    **/
    count<T extends email_verification_codesCountArgs>(
      args?: Subset<T, email_verification_codesCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], Email_verification_codesCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Email_verification_codes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {Email_verification_codesAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends Email_verification_codesAggregateArgs>(args: Subset<T, Email_verification_codesAggregateArgs>): Prisma.PrismaPromise<GetEmail_verification_codesAggregateType<T>>

    /**
     * Group by Email_verification_codes.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {email_verification_codesGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends email_verification_codesGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: email_verification_codesGroupByArgs['orderBy'] }
        : { orderBy?: email_verification_codesGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, email_verification_codesGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetEmail_verification_codesGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the email_verification_codes model
   */
  readonly fields: email_verification_codesFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for email_verification_codes.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__email_verification_codesClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user<T extends usersDefaultArgs<ExtArgs> = {}>(args?: Subset<T, usersDefaultArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the email_verification_codes model
   */
  interface email_verification_codesFieldRefs {
    readonly id: FieldRef<"email_verification_codes", 'Int'>
    readonly user_id: FieldRef<"email_verification_codes", 'Int'>
    readonly code_hash: FieldRef<"email_verification_codes", 'String'>
    readonly expires_at: FieldRef<"email_verification_codes", 'DateTime'>
    readonly created_at: FieldRef<"email_verification_codes", 'DateTime'>
    readonly used: FieldRef<"email_verification_codes", 'Boolean'>
    readonly attempts: FieldRef<"email_verification_codes", 'Int'>
  }
    

  // Custom InputTypes
  /**
   * email_verification_codes findUnique
   */
  export type email_verification_codesFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * Filter, which email_verification_codes to fetch.
     */
    where: email_verification_codesWhereUniqueInput
  }

  /**
   * email_verification_codes findUniqueOrThrow
   */
  export type email_verification_codesFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * Filter, which email_verification_codes to fetch.
     */
    where: email_verification_codesWhereUniqueInput
  }

  /**
   * email_verification_codes findFirst
   */
  export type email_verification_codesFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * Filter, which email_verification_codes to fetch.
     */
    where?: email_verification_codesWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of email_verification_codes to fetch.
     */
    orderBy?: email_verification_codesOrderByWithRelationInput | email_verification_codesOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for email_verification_codes.
     */
    cursor?: email_verification_codesWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` email_verification_codes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` email_verification_codes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of email_verification_codes.
     */
    distinct?: Email_verification_codesScalarFieldEnum | Email_verification_codesScalarFieldEnum[]
  }

  /**
   * email_verification_codes findFirstOrThrow
   */
  export type email_verification_codesFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * Filter, which email_verification_codes to fetch.
     */
    where?: email_verification_codesWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of email_verification_codes to fetch.
     */
    orderBy?: email_verification_codesOrderByWithRelationInput | email_verification_codesOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for email_verification_codes.
     */
    cursor?: email_verification_codesWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` email_verification_codes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` email_verification_codes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of email_verification_codes.
     */
    distinct?: Email_verification_codesScalarFieldEnum | Email_verification_codesScalarFieldEnum[]
  }

  /**
   * email_verification_codes findMany
   */
  export type email_verification_codesFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * Filter, which email_verification_codes to fetch.
     */
    where?: email_verification_codesWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of email_verification_codes to fetch.
     */
    orderBy?: email_verification_codesOrderByWithRelationInput | email_verification_codesOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing email_verification_codes.
     */
    cursor?: email_verification_codesWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` email_verification_codes from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` email_verification_codes.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of email_verification_codes.
     */
    distinct?: Email_verification_codesScalarFieldEnum | Email_verification_codesScalarFieldEnum[]
  }

  /**
   * email_verification_codes create
   */
  export type email_verification_codesCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * The data needed to create a email_verification_codes.
     */
    data: XOR<email_verification_codesCreateInput, email_verification_codesUncheckedCreateInput>
  }

  /**
   * email_verification_codes createMany
   */
  export type email_verification_codesCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many email_verification_codes.
     */
    data: email_verification_codesCreateManyInput | email_verification_codesCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * email_verification_codes createManyAndReturn
   */
  export type email_verification_codesCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * The data used to create many email_verification_codes.
     */
    data: email_verification_codesCreateManyInput | email_verification_codesCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * email_verification_codes update
   */
  export type email_verification_codesUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * The data needed to update a email_verification_codes.
     */
    data: XOR<email_verification_codesUpdateInput, email_verification_codesUncheckedUpdateInput>
    /**
     * Choose, which email_verification_codes to update.
     */
    where: email_verification_codesWhereUniqueInput
  }

  /**
   * email_verification_codes updateMany
   */
  export type email_verification_codesUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update email_verification_codes.
     */
    data: XOR<email_verification_codesUpdateManyMutationInput, email_verification_codesUncheckedUpdateManyInput>
    /**
     * Filter which email_verification_codes to update
     */
    where?: email_verification_codesWhereInput
    /**
     * Limit how many email_verification_codes to update.
     */
    limit?: number
  }

  /**
   * email_verification_codes updateManyAndReturn
   */
  export type email_verification_codesUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * The data used to update email_verification_codes.
     */
    data: XOR<email_verification_codesUpdateManyMutationInput, email_verification_codesUncheckedUpdateManyInput>
    /**
     * Filter which email_verification_codes to update
     */
    where?: email_verification_codesWhereInput
    /**
     * Limit how many email_verification_codes to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * email_verification_codes upsert
   */
  export type email_verification_codesUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * The filter to search for the email_verification_codes to update in case it exists.
     */
    where: email_verification_codesWhereUniqueInput
    /**
     * In case the email_verification_codes found by the `where` argument doesn't exist, create a new email_verification_codes with this data.
     */
    create: XOR<email_verification_codesCreateInput, email_verification_codesUncheckedCreateInput>
    /**
     * In case the email_verification_codes was found with the provided `where` argument, update it with this data.
     */
    update: XOR<email_verification_codesUpdateInput, email_verification_codesUncheckedUpdateInput>
  }

  /**
   * email_verification_codes delete
   */
  export type email_verification_codesDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    /**
     * Filter which email_verification_codes to delete.
     */
    where: email_verification_codesWhereUniqueInput
  }

  /**
   * email_verification_codes deleteMany
   */
  export type email_verification_codesDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which email_verification_codes to delete
     */
    where?: email_verification_codesWhereInput
    /**
     * Limit how many email_verification_codes to delete.
     */
    limit?: number
  }

  /**
   * email_verification_codes without action
   */
  export type email_verification_codesDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
  }


  /**
   * Model users
   */

  export type AggregateUsers = {
    _count: UsersCountAggregateOutputType | null
    _avg: UsersAvgAggregateOutputType | null
    _sum: UsersSumAggregateOutputType | null
    _min: UsersMinAggregateOutputType | null
    _max: UsersMaxAggregateOutputType | null
  }

  export type UsersAvgAggregateOutputType = {
    id: number | null
  }

  export type UsersSumAggregateOutputType = {
    id: number | null
  }

  export type UsersMinAggregateOutputType = {
    id: number | null
    username: string | null
    email: string | null
    password_hash: string | null
    phone: string | null
    bio: string | null
    next_surf: string | null
    avatar_url: string | null
    github_id: string | null
    role: string | null
    email_verified: boolean | null
    created_at: Date | null
    status: string | null
    deleted_at: Date | null
  }

  export type UsersMaxAggregateOutputType = {
    id: number | null
    username: string | null
    email: string | null
    password_hash: string | null
    phone: string | null
    bio: string | null
    next_surf: string | null
    avatar_url: string | null
    github_id: string | null
    role: string | null
    email_verified: boolean | null
    created_at: Date | null
    status: string | null
    deleted_at: Date | null
  }

  export type UsersCountAggregateOutputType = {
    id: number
    username: number
    email: number
    password_hash: number
    phone: number
    bio: number
    next_surf: number
    avatar_url: number
    github_id: number
    role: number
    email_verified: number
    created_at: number
    status: number
    deleted_at: number
    _all: number
  }


  export type UsersAvgAggregateInputType = {
    id?: true
  }

  export type UsersSumAggregateInputType = {
    id?: true
  }

  export type UsersMinAggregateInputType = {
    id?: true
    username?: true
    email?: true
    password_hash?: true
    phone?: true
    bio?: true
    next_surf?: true
    avatar_url?: true
    github_id?: true
    role?: true
    email_verified?: true
    created_at?: true
    status?: true
    deleted_at?: true
  }

  export type UsersMaxAggregateInputType = {
    id?: true
    username?: true
    email?: true
    password_hash?: true
    phone?: true
    bio?: true
    next_surf?: true
    avatar_url?: true
    github_id?: true
    role?: true
    email_verified?: true
    created_at?: true
    status?: true
    deleted_at?: true
  }

  export type UsersCountAggregateInputType = {
    id?: true
    username?: true
    email?: true
    password_hash?: true
    phone?: true
    bio?: true
    next_surf?: true
    avatar_url?: true
    github_id?: true
    role?: true
    email_verified?: true
    created_at?: true
    status?: true
    deleted_at?: true
    _all?: true
  }

  export type UsersAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which users to aggregate.
     */
    where?: usersWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of users to fetch.
     */
    orderBy?: usersOrderByWithRelationInput | usersOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: usersWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned users
    **/
    _count?: true | UsersCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: UsersAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: UsersSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: UsersMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: UsersMaxAggregateInputType
  }

  export type GetUsersAggregateType<T extends UsersAggregateArgs> = {
        [P in keyof T & keyof AggregateUsers]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateUsers[P]>
      : GetScalarType<T[P], AggregateUsers[P]>
  }




  export type usersGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: usersWhereInput
    orderBy?: usersOrderByWithAggregationInput | usersOrderByWithAggregationInput[]
    by: UsersScalarFieldEnum[] | UsersScalarFieldEnum
    having?: usersScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: UsersCountAggregateInputType | true
    _avg?: UsersAvgAggregateInputType
    _sum?: UsersSumAggregateInputType
    _min?: UsersMinAggregateInputType
    _max?: UsersMaxAggregateInputType
  }

  export type UsersGroupByOutputType = {
    id: number
    username: string
    email: string | null
    password_hash: string | null
    phone: string | null
    bio: string | null
    next_surf: string | null
    avatar_url: string | null
    github_id: string | null
    role: string
    email_verified: boolean
    created_at: Date
    status: string
    deleted_at: Date | null
    _count: UsersCountAggregateOutputType | null
    _avg: UsersAvgAggregateOutputType | null
    _sum: UsersSumAggregateOutputType | null
    _min: UsersMinAggregateOutputType | null
    _max: UsersMaxAggregateOutputType | null
  }

  type GetUsersGroupByPayload<T extends usersGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<UsersGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof UsersGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], UsersGroupByOutputType[P]>
            : GetScalarType<T[P], UsersGroupByOutputType[P]>
        }
      >
    >


  export type usersSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    phone?: boolean
    bio?: boolean
    next_surf?: boolean
    avatar_url?: boolean
    github_id?: boolean
    role?: boolean
    email_verified?: boolean
    created_at?: boolean
    status?: boolean
    deleted_at?: boolean
    user_sessions?: boolean | users$user_sessionsArgs<ExtArgs>
    email_verification_codes?: boolean | users$email_verification_codesArgs<ExtArgs>
    sent_friend_requests?: boolean | users$sent_friend_requestsArgs<ExtArgs>
    received_friend_requests?: boolean | users$received_friend_requestsArgs<ExtArgs>
    _count?: boolean | UsersCountOutputTypeDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["users"]>

  export type usersSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    phone?: boolean
    bio?: boolean
    next_surf?: boolean
    avatar_url?: boolean
    github_id?: boolean
    role?: boolean
    email_verified?: boolean
    created_at?: boolean
    status?: boolean
    deleted_at?: boolean
  }, ExtArgs["result"]["users"]>

  export type usersSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    phone?: boolean
    bio?: boolean
    next_surf?: boolean
    avatar_url?: boolean
    github_id?: boolean
    role?: boolean
    email_verified?: boolean
    created_at?: boolean
    status?: boolean
    deleted_at?: boolean
  }, ExtArgs["result"]["users"]>

  export type usersSelectScalar = {
    id?: boolean
    username?: boolean
    email?: boolean
    password_hash?: boolean
    phone?: boolean
    bio?: boolean
    next_surf?: boolean
    avatar_url?: boolean
    github_id?: boolean
    role?: boolean
    email_verified?: boolean
    created_at?: boolean
    status?: boolean
    deleted_at?: boolean
  }

  export type usersOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "username" | "email" | "password_hash" | "phone" | "bio" | "next_surf" | "avatar_url" | "github_id" | "role" | "email_verified" | "created_at" | "status" | "deleted_at", ExtArgs["result"]["users"]>
  export type usersInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    user_sessions?: boolean | users$user_sessionsArgs<ExtArgs>
    email_verification_codes?: boolean | users$email_verification_codesArgs<ExtArgs>
    sent_friend_requests?: boolean | users$sent_friend_requestsArgs<ExtArgs>
    received_friend_requests?: boolean | users$received_friend_requestsArgs<ExtArgs>
    _count?: boolean | UsersCountOutputTypeDefaultArgs<ExtArgs>
  }
  export type usersIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}
  export type usersIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {}

  export type $usersPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "users"
    objects: {
      user_sessions: Prisma.$user_sessionsPayload<ExtArgs>[]
      email_verification_codes: Prisma.$email_verification_codesPayload<ExtArgs>[]
      sent_friend_requests: Prisma.$friendshipsPayload<ExtArgs>[]
      received_friend_requests: Prisma.$friendshipsPayload<ExtArgs>[]
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      username: string
      email: string | null
      password_hash: string | null
      phone: string | null
      bio: string | null
      next_surf: string | null
      avatar_url: string | null
      github_id: string | null
      role: string
      email_verified: boolean
      created_at: Date
      status: string
      deleted_at: Date | null
    }, ExtArgs["result"]["users"]>
    composites: {}
  }

  type usersGetPayload<S extends boolean | null | undefined | usersDefaultArgs> = $Result.GetResult<Prisma.$usersPayload, S>

  type usersCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<usersFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: UsersCountAggregateInputType | true
    }

  export interface usersDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['users'], meta: { name: 'users' } }
    /**
     * Find zero or one Users that matches the filter.
     * @param {usersFindUniqueArgs} args - Arguments to find a Users
     * @example
     * // Get one Users
     * const users = await prisma.users.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends usersFindUniqueArgs>(args: SelectSubset<T, usersFindUniqueArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Users that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {usersFindUniqueOrThrowArgs} args - Arguments to find a Users
     * @example
     * // Get one Users
     * const users = await prisma.users.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends usersFindUniqueOrThrowArgs>(args: SelectSubset<T, usersFindUniqueOrThrowArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {usersFindFirstArgs} args - Arguments to find a Users
     * @example
     * // Get one Users
     * const users = await prisma.users.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends usersFindFirstArgs>(args?: SelectSubset<T, usersFindFirstArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Users that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {usersFindFirstOrThrowArgs} args - Arguments to find a Users
     * @example
     * // Get one Users
     * const users = await prisma.users.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends usersFindFirstOrThrowArgs>(args?: SelectSubset<T, usersFindFirstOrThrowArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Users that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {usersFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Users
     * const users = await prisma.users.findMany()
     * 
     * // Get first 10 Users
     * const users = await prisma.users.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const usersWithIdOnly = await prisma.users.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends usersFindManyArgs>(args?: SelectSubset<T, usersFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Users.
     * @param {usersCreateArgs} args - Arguments to create a Users.
     * @example
     * // Create one Users
     * const Users = await prisma.users.create({
     *   data: {
     *     // ... data to create a Users
     *   }
     * })
     * 
     */
    create<T extends usersCreateArgs>(args: SelectSubset<T, usersCreateArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Users.
     * @param {usersCreateManyArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const users = await prisma.users.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends usersCreateManyArgs>(args?: SelectSubset<T, usersCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Users and returns the data saved in the database.
     * @param {usersCreateManyAndReturnArgs} args - Arguments to create many Users.
     * @example
     * // Create many Users
     * const users = await prisma.users.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Users and only return the `id`
     * const usersWithIdOnly = await prisma.users.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends usersCreateManyAndReturnArgs>(args?: SelectSubset<T, usersCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Users.
     * @param {usersDeleteArgs} args - Arguments to delete one Users.
     * @example
     * // Delete one Users
     * const Users = await prisma.users.delete({
     *   where: {
     *     // ... filter to delete one Users
     *   }
     * })
     * 
     */
    delete<T extends usersDeleteArgs>(args: SelectSubset<T, usersDeleteArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Users.
     * @param {usersUpdateArgs} args - Arguments to update one Users.
     * @example
     * // Update one Users
     * const users = await prisma.users.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends usersUpdateArgs>(args: SelectSubset<T, usersUpdateArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Users.
     * @param {usersDeleteManyArgs} args - Arguments to filter Users to delete.
     * @example
     * // Delete a few Users
     * const { count } = await prisma.users.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends usersDeleteManyArgs>(args?: SelectSubset<T, usersDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {usersUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Users
     * const users = await prisma.users.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends usersUpdateManyArgs>(args: SelectSubset<T, usersUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Users and returns the data updated in the database.
     * @param {usersUpdateManyAndReturnArgs} args - Arguments to update many Users.
     * @example
     * // Update many Users
     * const users = await prisma.users.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Users and only return the `id`
     * const usersWithIdOnly = await prisma.users.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends usersUpdateManyAndReturnArgs>(args: SelectSubset<T, usersUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Users.
     * @param {usersUpsertArgs} args - Arguments to update or create a Users.
     * @example
     * // Update or create a Users
     * const users = await prisma.users.upsert({
     *   create: {
     *     // ... data to create a Users
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Users we want to update
     *   }
     * })
     */
    upsert<T extends usersUpsertArgs>(args: SelectSubset<T, usersUpsertArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {usersCountArgs} args - Arguments to filter Users to count.
     * @example
     * // Count the number of Users
     * const count = await prisma.users.count({
     *   where: {
     *     // ... the filter for the Users we want to count
     *   }
     * })
    **/
    count<T extends usersCountArgs>(
      args?: Subset<T, usersCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], UsersCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {UsersAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends UsersAggregateArgs>(args: Subset<T, UsersAggregateArgs>): Prisma.PrismaPromise<GetUsersAggregateType<T>>

    /**
     * Group by Users.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {usersGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends usersGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: usersGroupByArgs['orderBy'] }
        : { orderBy?: usersGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, usersGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetUsersGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the users model
   */
  readonly fields: usersFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for users.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__usersClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    user_sessions<T extends users$user_sessionsArgs<ExtArgs> = {}>(args?: Subset<T, users$user_sessionsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$user_sessionsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    email_verification_codes<T extends users$email_verification_codesArgs<ExtArgs> = {}>(args?: Subset<T, users$email_verification_codesArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$email_verification_codesPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    sent_friend_requests<T extends users$sent_friend_requestsArgs<ExtArgs> = {}>(args?: Subset<T, users$sent_friend_requestsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    received_friend_requests<T extends users$received_friend_requestsArgs<ExtArgs> = {}>(args?: Subset<T, users$received_friend_requestsArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions> | Null>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the users model
   */
  interface usersFieldRefs {
    readonly id: FieldRef<"users", 'Int'>
    readonly username: FieldRef<"users", 'String'>
    readonly email: FieldRef<"users", 'String'>
    readonly password_hash: FieldRef<"users", 'String'>
    readonly phone: FieldRef<"users", 'String'>
    readonly bio: FieldRef<"users", 'String'>
    readonly next_surf: FieldRef<"users", 'String'>
    readonly avatar_url: FieldRef<"users", 'String'>
    readonly github_id: FieldRef<"users", 'String'>
    readonly role: FieldRef<"users", 'String'>
    readonly email_verified: FieldRef<"users", 'Boolean'>
    readonly created_at: FieldRef<"users", 'DateTime'>
    readonly status: FieldRef<"users", 'String'>
    readonly deleted_at: FieldRef<"users", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * users findUnique
   */
  export type usersFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * Filter, which users to fetch.
     */
    where: usersWhereUniqueInput
  }

  /**
   * users findUniqueOrThrow
   */
  export type usersFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * Filter, which users to fetch.
     */
    where: usersWhereUniqueInput
  }

  /**
   * users findFirst
   */
  export type usersFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * Filter, which users to fetch.
     */
    where?: usersWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of users to fetch.
     */
    orderBy?: usersOrderByWithRelationInput | usersOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for users.
     */
    cursor?: usersWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of users.
     */
    distinct?: UsersScalarFieldEnum | UsersScalarFieldEnum[]
  }

  /**
   * users findFirstOrThrow
   */
  export type usersFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * Filter, which users to fetch.
     */
    where?: usersWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of users to fetch.
     */
    orderBy?: usersOrderByWithRelationInput | usersOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for users.
     */
    cursor?: usersWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of users.
     */
    distinct?: UsersScalarFieldEnum | UsersScalarFieldEnum[]
  }

  /**
   * users findMany
   */
  export type usersFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * Filter, which users to fetch.
     */
    where?: usersWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of users to fetch.
     */
    orderBy?: usersOrderByWithRelationInput | usersOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing users.
     */
    cursor?: usersWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` users from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` users.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of users.
     */
    distinct?: UsersScalarFieldEnum | UsersScalarFieldEnum[]
  }

  /**
   * users create
   */
  export type usersCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * The data needed to create a users.
     */
    data: XOR<usersCreateInput, usersUncheckedCreateInput>
  }

  /**
   * users createMany
   */
  export type usersCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many users.
     */
    data: usersCreateManyInput | usersCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * users createManyAndReturn
   */
  export type usersCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * The data used to create many users.
     */
    data: usersCreateManyInput | usersCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * users update
   */
  export type usersUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * The data needed to update a users.
     */
    data: XOR<usersUpdateInput, usersUncheckedUpdateInput>
    /**
     * Choose, which users to update.
     */
    where: usersWhereUniqueInput
  }

  /**
   * users updateMany
   */
  export type usersUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update users.
     */
    data: XOR<usersUpdateManyMutationInput, usersUncheckedUpdateManyInput>
    /**
     * Filter which users to update
     */
    where?: usersWhereInput
    /**
     * Limit how many users to update.
     */
    limit?: number
  }

  /**
   * users updateManyAndReturn
   */
  export type usersUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * The data used to update users.
     */
    data: XOR<usersUpdateManyMutationInput, usersUncheckedUpdateManyInput>
    /**
     * Filter which users to update
     */
    where?: usersWhereInput
    /**
     * Limit how many users to update.
     */
    limit?: number
  }

  /**
   * users upsert
   */
  export type usersUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * The filter to search for the users to update in case it exists.
     */
    where: usersWhereUniqueInput
    /**
     * In case the users found by the `where` argument doesn't exist, create a new users with this data.
     */
    create: XOR<usersCreateInput, usersUncheckedCreateInput>
    /**
     * In case the users was found with the provided `where` argument, update it with this data.
     */
    update: XOR<usersUpdateInput, usersUncheckedUpdateInput>
  }

  /**
   * users delete
   */
  export type usersDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
    /**
     * Filter which users to delete.
     */
    where: usersWhereUniqueInput
  }

  /**
   * users deleteMany
   */
  export type usersDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which users to delete
     */
    where?: usersWhereInput
    /**
     * Limit how many users to delete.
     */
    limit?: number
  }

  /**
   * users.user_sessions
   */
  export type users$user_sessionsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the user_sessions
     */
    select?: user_sessionsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the user_sessions
     */
    omit?: user_sessionsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: user_sessionsInclude<ExtArgs> | null
    where?: user_sessionsWhereInput
    orderBy?: user_sessionsOrderByWithRelationInput | user_sessionsOrderByWithRelationInput[]
    cursor?: user_sessionsWhereUniqueInput
    take?: number
    skip?: number
    distinct?: User_sessionsScalarFieldEnum | User_sessionsScalarFieldEnum[]
  }

  /**
   * users.email_verification_codes
   */
  export type users$email_verification_codesArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the email_verification_codes
     */
    select?: email_verification_codesSelect<ExtArgs> | null
    /**
     * Omit specific fields from the email_verification_codes
     */
    omit?: email_verification_codesOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: email_verification_codesInclude<ExtArgs> | null
    where?: email_verification_codesWhereInput
    orderBy?: email_verification_codesOrderByWithRelationInput | email_verification_codesOrderByWithRelationInput[]
    cursor?: email_verification_codesWhereUniqueInput
    take?: number
    skip?: number
    distinct?: Email_verification_codesScalarFieldEnum | Email_verification_codesScalarFieldEnum[]
  }

  /**
   * users.sent_friend_requests
   */
  export type users$sent_friend_requestsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    where?: friendshipsWhereInput
    orderBy?: friendshipsOrderByWithRelationInput | friendshipsOrderByWithRelationInput[]
    cursor?: friendshipsWhereUniqueInput
    take?: number
    skip?: number
    distinct?: FriendshipsScalarFieldEnum | FriendshipsScalarFieldEnum[]
  }

  /**
   * users.received_friend_requests
   */
  export type users$received_friend_requestsArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    where?: friendshipsWhereInput
    orderBy?: friendshipsOrderByWithRelationInput | friendshipsOrderByWithRelationInput[]
    cursor?: friendshipsWhereUniqueInput
    take?: number
    skip?: number
    distinct?: FriendshipsScalarFieldEnum | FriendshipsScalarFieldEnum[]
  }

  /**
   * users without action
   */
  export type usersDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the users
     */
    select?: usersSelect<ExtArgs> | null
    /**
     * Omit specific fields from the users
     */
    omit?: usersOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: usersInclude<ExtArgs> | null
  }


  /**
   * Model Prodcast
   */

  export type AggregateProdcast = {
    _count: ProdcastCountAggregateOutputType | null
    _avg: ProdcastAvgAggregateOutputType | null
    _sum: ProdcastSumAggregateOutputType | null
    _min: ProdcastMinAggregateOutputType | null
    _max: ProdcastMaxAggregateOutputType | null
  }

  export type ProdcastAvgAggregateOutputType = {
    user_id: number | null
  }

  export type ProdcastSumAggregateOutputType = {
    user_id: number | null
  }

  export type ProdcastMinAggregateOutputType = {
    user_id: number | null
    pool: boolean | null
    loan: boolean | null
    tc_scheduler: boolean | null
    notif: boolean | null
    trustcircle: boolean | null
    created_at: Date | null
    updated_at: Date | null
  }

  export type ProdcastMaxAggregateOutputType = {
    user_id: number | null
    pool: boolean | null
    loan: boolean | null
    tc_scheduler: boolean | null
    notif: boolean | null
    trustcircle: boolean | null
    created_at: Date | null
    updated_at: Date | null
  }

  export type ProdcastCountAggregateOutputType = {
    user_id: number
    pool: number
    loan: number
    tc_scheduler: number
    notif: number
    trustcircle: number
    created_at: number
    updated_at: number
    _all: number
  }


  export type ProdcastAvgAggregateInputType = {
    user_id?: true
  }

  export type ProdcastSumAggregateInputType = {
    user_id?: true
  }

  export type ProdcastMinAggregateInputType = {
    user_id?: true
    pool?: true
    loan?: true
    tc_scheduler?: true
    notif?: true
    trustcircle?: true
    created_at?: true
    updated_at?: true
  }

  export type ProdcastMaxAggregateInputType = {
    user_id?: true
    pool?: true
    loan?: true
    tc_scheduler?: true
    notif?: true
    trustcircle?: true
    created_at?: true
    updated_at?: true
  }

  export type ProdcastCountAggregateInputType = {
    user_id?: true
    pool?: true
    loan?: true
    tc_scheduler?: true
    notif?: true
    trustcircle?: true
    created_at?: true
    updated_at?: true
    _all?: true
  }

  export type ProdcastAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Prodcast to aggregate.
     */
    where?: ProdcastWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Prodcasts to fetch.
     */
    orderBy?: ProdcastOrderByWithRelationInput | ProdcastOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: ProdcastWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Prodcasts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Prodcasts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned Prodcasts
    **/
    _count?: true | ProdcastCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: ProdcastAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: ProdcastSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: ProdcastMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: ProdcastMaxAggregateInputType
  }

  export type GetProdcastAggregateType<T extends ProdcastAggregateArgs> = {
        [P in keyof T & keyof AggregateProdcast]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateProdcast[P]>
      : GetScalarType<T[P], AggregateProdcast[P]>
  }




  export type ProdcastGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: ProdcastWhereInput
    orderBy?: ProdcastOrderByWithAggregationInput | ProdcastOrderByWithAggregationInput[]
    by: ProdcastScalarFieldEnum[] | ProdcastScalarFieldEnum
    having?: ProdcastScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: ProdcastCountAggregateInputType | true
    _avg?: ProdcastAvgAggregateInputType
    _sum?: ProdcastSumAggregateInputType
    _min?: ProdcastMinAggregateInputType
    _max?: ProdcastMaxAggregateInputType
  }

  export type ProdcastGroupByOutputType = {
    user_id: number
    pool: boolean
    loan: boolean
    tc_scheduler: boolean
    notif: boolean
    trustcircle: boolean
    created_at: Date
    updated_at: Date
    _count: ProdcastCountAggregateOutputType | null
    _avg: ProdcastAvgAggregateOutputType | null
    _sum: ProdcastSumAggregateOutputType | null
    _min: ProdcastMinAggregateOutputType | null
    _max: ProdcastMaxAggregateOutputType | null
  }

  type GetProdcastGroupByPayload<T extends ProdcastGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<ProdcastGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof ProdcastGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], ProdcastGroupByOutputType[P]>
            : GetScalarType<T[P], ProdcastGroupByOutputType[P]>
        }
      >
    >


  export type ProdcastSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    user_id?: boolean
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: boolean
    updated_at?: boolean
  }, ExtArgs["result"]["prodcast"]>

  export type ProdcastSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    user_id?: boolean
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: boolean
    updated_at?: boolean
  }, ExtArgs["result"]["prodcast"]>

  export type ProdcastSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    user_id?: boolean
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: boolean
    updated_at?: boolean
  }, ExtArgs["result"]["prodcast"]>

  export type ProdcastSelectScalar = {
    user_id?: boolean
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: boolean
    updated_at?: boolean
  }

  export type ProdcastOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"user_id" | "pool" | "loan" | "tc_scheduler" | "notif" | "trustcircle" | "created_at" | "updated_at", ExtArgs["result"]["prodcast"]>

  export type $ProdcastPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "Prodcast"
    objects: {}
    scalars: $Extensions.GetPayloadResult<{
      user_id: number
      pool: boolean
      loan: boolean
      tc_scheduler: boolean
      notif: boolean
      trustcircle: boolean
      created_at: Date
      updated_at: Date
    }, ExtArgs["result"]["prodcast"]>
    composites: {}
  }

  type ProdcastGetPayload<S extends boolean | null | undefined | ProdcastDefaultArgs> = $Result.GetResult<Prisma.$ProdcastPayload, S>

  type ProdcastCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<ProdcastFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: ProdcastCountAggregateInputType | true
    }

  export interface ProdcastDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['Prodcast'], meta: { name: 'Prodcast' } }
    /**
     * Find zero or one Prodcast that matches the filter.
     * @param {ProdcastFindUniqueArgs} args - Arguments to find a Prodcast
     * @example
     * // Get one Prodcast
     * const prodcast = await prisma.prodcast.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends ProdcastFindUniqueArgs>(args: SelectSubset<T, ProdcastFindUniqueArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Prodcast that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {ProdcastFindUniqueOrThrowArgs} args - Arguments to find a Prodcast
     * @example
     * // Get one Prodcast
     * const prodcast = await prisma.prodcast.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends ProdcastFindUniqueOrThrowArgs>(args: SelectSubset<T, ProdcastFindUniqueOrThrowArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Prodcast that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastFindFirstArgs} args - Arguments to find a Prodcast
     * @example
     * // Get one Prodcast
     * const prodcast = await prisma.prodcast.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends ProdcastFindFirstArgs>(args?: SelectSubset<T, ProdcastFindFirstArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Prodcast that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastFindFirstOrThrowArgs} args - Arguments to find a Prodcast
     * @example
     * // Get one Prodcast
     * const prodcast = await prisma.prodcast.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends ProdcastFindFirstOrThrowArgs>(args?: SelectSubset<T, ProdcastFindFirstOrThrowArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Prodcasts that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Prodcasts
     * const prodcasts = await prisma.prodcast.findMany()
     * 
     * // Get first 10 Prodcasts
     * const prodcasts = await prisma.prodcast.findMany({ take: 10 })
     * 
     * // Only select the `user_id`
     * const prodcastWithUser_idOnly = await prisma.prodcast.findMany({ select: { user_id: true } })
     * 
     */
    findMany<T extends ProdcastFindManyArgs>(args?: SelectSubset<T, ProdcastFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Prodcast.
     * @param {ProdcastCreateArgs} args - Arguments to create a Prodcast.
     * @example
     * // Create one Prodcast
     * const Prodcast = await prisma.prodcast.create({
     *   data: {
     *     // ... data to create a Prodcast
     *   }
     * })
     * 
     */
    create<T extends ProdcastCreateArgs>(args: SelectSubset<T, ProdcastCreateArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Prodcasts.
     * @param {ProdcastCreateManyArgs} args - Arguments to create many Prodcasts.
     * @example
     * // Create many Prodcasts
     * const prodcast = await prisma.prodcast.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends ProdcastCreateManyArgs>(args?: SelectSubset<T, ProdcastCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Prodcasts and returns the data saved in the database.
     * @param {ProdcastCreateManyAndReturnArgs} args - Arguments to create many Prodcasts.
     * @example
     * // Create many Prodcasts
     * const prodcast = await prisma.prodcast.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Prodcasts and only return the `user_id`
     * const prodcastWithUser_idOnly = await prisma.prodcast.createManyAndReturn({
     *   select: { user_id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends ProdcastCreateManyAndReturnArgs>(args?: SelectSubset<T, ProdcastCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Prodcast.
     * @param {ProdcastDeleteArgs} args - Arguments to delete one Prodcast.
     * @example
     * // Delete one Prodcast
     * const Prodcast = await prisma.prodcast.delete({
     *   where: {
     *     // ... filter to delete one Prodcast
     *   }
     * })
     * 
     */
    delete<T extends ProdcastDeleteArgs>(args: SelectSubset<T, ProdcastDeleteArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Prodcast.
     * @param {ProdcastUpdateArgs} args - Arguments to update one Prodcast.
     * @example
     * // Update one Prodcast
     * const prodcast = await prisma.prodcast.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends ProdcastUpdateArgs>(args: SelectSubset<T, ProdcastUpdateArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Prodcasts.
     * @param {ProdcastDeleteManyArgs} args - Arguments to filter Prodcasts to delete.
     * @example
     * // Delete a few Prodcasts
     * const { count } = await prisma.prodcast.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends ProdcastDeleteManyArgs>(args?: SelectSubset<T, ProdcastDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Prodcasts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Prodcasts
     * const prodcast = await prisma.prodcast.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends ProdcastUpdateManyArgs>(args: SelectSubset<T, ProdcastUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Prodcasts and returns the data updated in the database.
     * @param {ProdcastUpdateManyAndReturnArgs} args - Arguments to update many Prodcasts.
     * @example
     * // Update many Prodcasts
     * const prodcast = await prisma.prodcast.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Prodcasts and only return the `user_id`
     * const prodcastWithUser_idOnly = await prisma.prodcast.updateManyAndReturn({
     *   select: { user_id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends ProdcastUpdateManyAndReturnArgs>(args: SelectSubset<T, ProdcastUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Prodcast.
     * @param {ProdcastUpsertArgs} args - Arguments to update or create a Prodcast.
     * @example
     * // Update or create a Prodcast
     * const prodcast = await prisma.prodcast.upsert({
     *   create: {
     *     // ... data to create a Prodcast
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Prodcast we want to update
     *   }
     * })
     */
    upsert<T extends ProdcastUpsertArgs>(args: SelectSubset<T, ProdcastUpsertArgs<ExtArgs>>): Prisma__ProdcastClient<$Result.GetResult<Prisma.$ProdcastPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Prodcasts.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastCountArgs} args - Arguments to filter Prodcasts to count.
     * @example
     * // Count the number of Prodcasts
     * const count = await prisma.prodcast.count({
     *   where: {
     *     // ... the filter for the Prodcasts we want to count
     *   }
     * })
    **/
    count<T extends ProdcastCountArgs>(
      args?: Subset<T, ProdcastCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], ProdcastCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Prodcast.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends ProdcastAggregateArgs>(args: Subset<T, ProdcastAggregateArgs>): Prisma.PrismaPromise<GetProdcastAggregateType<T>>

    /**
     * Group by Prodcast.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {ProdcastGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends ProdcastGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: ProdcastGroupByArgs['orderBy'] }
        : { orderBy?: ProdcastGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, ProdcastGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetProdcastGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the Prodcast model
   */
  readonly fields: ProdcastFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for Prodcast.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__ProdcastClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the Prodcast model
   */
  interface ProdcastFieldRefs {
    readonly user_id: FieldRef<"Prodcast", 'Int'>
    readonly pool: FieldRef<"Prodcast", 'Boolean'>
    readonly loan: FieldRef<"Prodcast", 'Boolean'>
    readonly tc_scheduler: FieldRef<"Prodcast", 'Boolean'>
    readonly notif: FieldRef<"Prodcast", 'Boolean'>
    readonly trustcircle: FieldRef<"Prodcast", 'Boolean'>
    readonly created_at: FieldRef<"Prodcast", 'DateTime'>
    readonly updated_at: FieldRef<"Prodcast", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * Prodcast findUnique
   */
  export type ProdcastFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * Filter, which Prodcast to fetch.
     */
    where: ProdcastWhereUniqueInput
  }

  /**
   * Prodcast findUniqueOrThrow
   */
  export type ProdcastFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * Filter, which Prodcast to fetch.
     */
    where: ProdcastWhereUniqueInput
  }

  /**
   * Prodcast findFirst
   */
  export type ProdcastFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * Filter, which Prodcast to fetch.
     */
    where?: ProdcastWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Prodcasts to fetch.
     */
    orderBy?: ProdcastOrderByWithRelationInput | ProdcastOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Prodcasts.
     */
    cursor?: ProdcastWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Prodcasts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Prodcasts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Prodcasts.
     */
    distinct?: ProdcastScalarFieldEnum | ProdcastScalarFieldEnum[]
  }

  /**
   * Prodcast findFirstOrThrow
   */
  export type ProdcastFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * Filter, which Prodcast to fetch.
     */
    where?: ProdcastWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Prodcasts to fetch.
     */
    orderBy?: ProdcastOrderByWithRelationInput | ProdcastOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for Prodcasts.
     */
    cursor?: ProdcastWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Prodcasts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Prodcasts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Prodcasts.
     */
    distinct?: ProdcastScalarFieldEnum | ProdcastScalarFieldEnum[]
  }

  /**
   * Prodcast findMany
   */
  export type ProdcastFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * Filter, which Prodcasts to fetch.
     */
    where?: ProdcastWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of Prodcasts to fetch.
     */
    orderBy?: ProdcastOrderByWithRelationInput | ProdcastOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing Prodcasts.
     */
    cursor?: ProdcastWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` Prodcasts from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` Prodcasts.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of Prodcasts.
     */
    distinct?: ProdcastScalarFieldEnum | ProdcastScalarFieldEnum[]
  }

  /**
   * Prodcast create
   */
  export type ProdcastCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * The data needed to create a Prodcast.
     */
    data: XOR<ProdcastCreateInput, ProdcastUncheckedCreateInput>
  }

  /**
   * Prodcast createMany
   */
  export type ProdcastCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many Prodcasts.
     */
    data: ProdcastCreateManyInput | ProdcastCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Prodcast createManyAndReturn
   */
  export type ProdcastCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * The data used to create many Prodcasts.
     */
    data: ProdcastCreateManyInput | ProdcastCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * Prodcast update
   */
  export type ProdcastUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * The data needed to update a Prodcast.
     */
    data: XOR<ProdcastUpdateInput, ProdcastUncheckedUpdateInput>
    /**
     * Choose, which Prodcast to update.
     */
    where: ProdcastWhereUniqueInput
  }

  /**
   * Prodcast updateMany
   */
  export type ProdcastUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update Prodcasts.
     */
    data: XOR<ProdcastUpdateManyMutationInput, ProdcastUncheckedUpdateManyInput>
    /**
     * Filter which Prodcasts to update
     */
    where?: ProdcastWhereInput
    /**
     * Limit how many Prodcasts to update.
     */
    limit?: number
  }

  /**
   * Prodcast updateManyAndReturn
   */
  export type ProdcastUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * The data used to update Prodcasts.
     */
    data: XOR<ProdcastUpdateManyMutationInput, ProdcastUncheckedUpdateManyInput>
    /**
     * Filter which Prodcasts to update
     */
    where?: ProdcastWhereInput
    /**
     * Limit how many Prodcasts to update.
     */
    limit?: number
  }

  /**
   * Prodcast upsert
   */
  export type ProdcastUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * The filter to search for the Prodcast to update in case it exists.
     */
    where: ProdcastWhereUniqueInput
    /**
     * In case the Prodcast found by the `where` argument doesn't exist, create a new Prodcast with this data.
     */
    create: XOR<ProdcastCreateInput, ProdcastUncheckedCreateInput>
    /**
     * In case the Prodcast was found with the provided `where` argument, update it with this data.
     */
    update: XOR<ProdcastUpdateInput, ProdcastUncheckedUpdateInput>
  }

  /**
   * Prodcast delete
   */
  export type ProdcastDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
    /**
     * Filter which Prodcast to delete.
     */
    where: ProdcastWhereUniqueInput
  }

  /**
   * Prodcast deleteMany
   */
  export type ProdcastDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which Prodcasts to delete
     */
    where?: ProdcastWhereInput
    /**
     * Limit how many Prodcasts to delete.
     */
    limit?: number
  }

  /**
   * Prodcast without action
   */
  export type ProdcastDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the Prodcast
     */
    select?: ProdcastSelect<ExtArgs> | null
    /**
     * Omit specific fields from the Prodcast
     */
    omit?: ProdcastOmit<ExtArgs> | null
  }


  /**
   * Model friendships
   */

  export type AggregateFriendships = {
    _count: FriendshipsCountAggregateOutputType | null
    _avg: FriendshipsAvgAggregateOutputType | null
    _sum: FriendshipsSumAggregateOutputType | null
    _min: FriendshipsMinAggregateOutputType | null
    _max: FriendshipsMaxAggregateOutputType | null
  }

  export type FriendshipsAvgAggregateOutputType = {
    id: number | null
    requester_id: number | null
    addressee_id: number | null
  }

  export type FriendshipsSumAggregateOutputType = {
    id: number | null
    requester_id: number | null
    addressee_id: number | null
  }

  export type FriendshipsMinAggregateOutputType = {
    id: number | null
    requester_id: number | null
    addressee_id: number | null
    status: $Enums.friendship_status | null
    created_at: Date | null
    updated_at: Date | null
  }

  export type FriendshipsMaxAggregateOutputType = {
    id: number | null
    requester_id: number | null
    addressee_id: number | null
    status: $Enums.friendship_status | null
    created_at: Date | null
    updated_at: Date | null
  }

  export type FriendshipsCountAggregateOutputType = {
    id: number
    requester_id: number
    addressee_id: number
    status: number
    created_at: number
    updated_at: number
    _all: number
  }


  export type FriendshipsAvgAggregateInputType = {
    id?: true
    requester_id?: true
    addressee_id?: true
  }

  export type FriendshipsSumAggregateInputType = {
    id?: true
    requester_id?: true
    addressee_id?: true
  }

  export type FriendshipsMinAggregateInputType = {
    id?: true
    requester_id?: true
    addressee_id?: true
    status?: true
    created_at?: true
    updated_at?: true
  }

  export type FriendshipsMaxAggregateInputType = {
    id?: true
    requester_id?: true
    addressee_id?: true
    status?: true
    created_at?: true
    updated_at?: true
  }

  export type FriendshipsCountAggregateInputType = {
    id?: true
    requester_id?: true
    addressee_id?: true
    status?: true
    created_at?: true
    updated_at?: true
    _all?: true
  }

  export type FriendshipsAggregateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which friendships to aggregate.
     */
    where?: friendshipsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of friendships to fetch.
     */
    orderBy?: friendshipsOrderByWithRelationInput | friendshipsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the start position
     */
    cursor?: friendshipsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` friendships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` friendships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Count returned friendships
    **/
    _count?: true | FriendshipsCountAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to average
    **/
    _avg?: FriendshipsAvgAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to sum
    **/
    _sum?: FriendshipsSumAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the minimum value
    **/
    _min?: FriendshipsMinAggregateInputType
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/aggregations Aggregation Docs}
     * 
     * Select which fields to find the maximum value
    **/
    _max?: FriendshipsMaxAggregateInputType
  }

  export type GetFriendshipsAggregateType<T extends FriendshipsAggregateArgs> = {
        [P in keyof T & keyof AggregateFriendships]: P extends '_count' | 'count'
      ? T[P] extends true
        ? number
        : GetScalarType<T[P], AggregateFriendships[P]>
      : GetScalarType<T[P], AggregateFriendships[P]>
  }




  export type friendshipsGroupByArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    where?: friendshipsWhereInput
    orderBy?: friendshipsOrderByWithAggregationInput | friendshipsOrderByWithAggregationInput[]
    by: FriendshipsScalarFieldEnum[] | FriendshipsScalarFieldEnum
    having?: friendshipsScalarWhereWithAggregatesInput
    take?: number
    skip?: number
    _count?: FriendshipsCountAggregateInputType | true
    _avg?: FriendshipsAvgAggregateInputType
    _sum?: FriendshipsSumAggregateInputType
    _min?: FriendshipsMinAggregateInputType
    _max?: FriendshipsMaxAggregateInputType
  }

  export type FriendshipsGroupByOutputType = {
    id: number
    requester_id: number
    addressee_id: number
    status: $Enums.friendship_status
    created_at: Date
    updated_at: Date
    _count: FriendshipsCountAggregateOutputType | null
    _avg: FriendshipsAvgAggregateOutputType | null
    _sum: FriendshipsSumAggregateOutputType | null
    _min: FriendshipsMinAggregateOutputType | null
    _max: FriendshipsMaxAggregateOutputType | null
  }

  type GetFriendshipsGroupByPayload<T extends friendshipsGroupByArgs> = Prisma.PrismaPromise<
    Array<
      PickEnumerable<FriendshipsGroupByOutputType, T['by']> &
        {
          [P in ((keyof T) & (keyof FriendshipsGroupByOutputType))]: P extends '_count'
            ? T[P] extends boolean
              ? number
              : GetScalarType<T[P], FriendshipsGroupByOutputType[P]>
            : GetScalarType<T[P], FriendshipsGroupByOutputType[P]>
        }
      >
    >


  export type friendshipsSelect<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    requester_id?: boolean
    addressee_id?: boolean
    status?: boolean
    created_at?: boolean
    updated_at?: boolean
    requester?: boolean | usersDefaultArgs<ExtArgs>
    addressee?: boolean | usersDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["friendships"]>

  export type friendshipsSelectCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    requester_id?: boolean
    addressee_id?: boolean
    status?: boolean
    created_at?: boolean
    updated_at?: boolean
    requester?: boolean | usersDefaultArgs<ExtArgs>
    addressee?: boolean | usersDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["friendships"]>

  export type friendshipsSelectUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetSelect<{
    id?: boolean
    requester_id?: boolean
    addressee_id?: boolean
    status?: boolean
    created_at?: boolean
    updated_at?: boolean
    requester?: boolean | usersDefaultArgs<ExtArgs>
    addressee?: boolean | usersDefaultArgs<ExtArgs>
  }, ExtArgs["result"]["friendships"]>

  export type friendshipsSelectScalar = {
    id?: boolean
    requester_id?: boolean
    addressee_id?: boolean
    status?: boolean
    created_at?: boolean
    updated_at?: boolean
  }

  export type friendshipsOmit<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = $Extensions.GetOmit<"id" | "requester_id" | "addressee_id" | "status" | "created_at" | "updated_at", ExtArgs["result"]["friendships"]>
  export type friendshipsInclude<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    requester?: boolean | usersDefaultArgs<ExtArgs>
    addressee?: boolean | usersDefaultArgs<ExtArgs>
  }
  export type friendshipsIncludeCreateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    requester?: boolean | usersDefaultArgs<ExtArgs>
    addressee?: boolean | usersDefaultArgs<ExtArgs>
  }
  export type friendshipsIncludeUpdateManyAndReturn<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    requester?: boolean | usersDefaultArgs<ExtArgs>
    addressee?: boolean | usersDefaultArgs<ExtArgs>
  }

  export type $friendshipsPayload<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    name: "friendships"
    objects: {
      requester: Prisma.$usersPayload<ExtArgs>
      addressee: Prisma.$usersPayload<ExtArgs>
    }
    scalars: $Extensions.GetPayloadResult<{
      id: number
      requester_id: number
      addressee_id: number
      status: $Enums.friendship_status
      created_at: Date
      updated_at: Date
    }, ExtArgs["result"]["friendships"]>
    composites: {}
  }

  type friendshipsGetPayload<S extends boolean | null | undefined | friendshipsDefaultArgs> = $Result.GetResult<Prisma.$friendshipsPayload, S>

  type friendshipsCountArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> =
    Omit<friendshipsFindManyArgs, 'select' | 'include' | 'distinct' | 'omit'> & {
      select?: FriendshipsCountAggregateInputType | true
    }

  export interface friendshipsDelegate<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> {
    [K: symbol]: { types: Prisma.TypeMap<ExtArgs>['model']['friendships'], meta: { name: 'friendships' } }
    /**
     * Find zero or one Friendships that matches the filter.
     * @param {friendshipsFindUniqueArgs} args - Arguments to find a Friendships
     * @example
     * // Get one Friendships
     * const friendships = await prisma.friendships.findUnique({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUnique<T extends friendshipsFindUniqueArgs>(args: SelectSubset<T, friendshipsFindUniqueArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findUnique", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find one Friendships that matches the filter or throw an error with `error.code='P2025'`
     * if no matches were found.
     * @param {friendshipsFindUniqueOrThrowArgs} args - Arguments to find a Friendships
     * @example
     * // Get one Friendships
     * const friendships = await prisma.friendships.findUniqueOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findUniqueOrThrow<T extends friendshipsFindUniqueOrThrowArgs>(args: SelectSubset<T, friendshipsFindUniqueOrThrowArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Friendships that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {friendshipsFindFirstArgs} args - Arguments to find a Friendships
     * @example
     * // Get one Friendships
     * const friendships = await prisma.friendships.findFirst({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirst<T extends friendshipsFindFirstArgs>(args?: SelectSubset<T, friendshipsFindFirstArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findFirst", GlobalOmitOptions> | null, null, ExtArgs, GlobalOmitOptions>

    /**
     * Find the first Friendships that matches the filter or
     * throw `PrismaKnownClientError` with `P2025` code if no matches were found.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {friendshipsFindFirstOrThrowArgs} args - Arguments to find a Friendships
     * @example
     * // Get one Friendships
     * const friendships = await prisma.friendships.findFirstOrThrow({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     */
    findFirstOrThrow<T extends friendshipsFindFirstOrThrowArgs>(args?: SelectSubset<T, friendshipsFindFirstOrThrowArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findFirstOrThrow", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Find zero or more Friendships that matches the filter.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {friendshipsFindManyArgs} args - Arguments to filter and select certain fields only.
     * @example
     * // Get all Friendships
     * const friendships = await prisma.friendships.findMany()
     * 
     * // Get first 10 Friendships
     * const friendships = await prisma.friendships.findMany({ take: 10 })
     * 
     * // Only select the `id`
     * const friendshipsWithIdOnly = await prisma.friendships.findMany({ select: { id: true } })
     * 
     */
    findMany<T extends friendshipsFindManyArgs>(args?: SelectSubset<T, friendshipsFindManyArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "findMany", GlobalOmitOptions>>

    /**
     * Create a Friendships.
     * @param {friendshipsCreateArgs} args - Arguments to create a Friendships.
     * @example
     * // Create one Friendships
     * const Friendships = await prisma.friendships.create({
     *   data: {
     *     // ... data to create a Friendships
     *   }
     * })
     * 
     */
    create<T extends friendshipsCreateArgs>(args: SelectSubset<T, friendshipsCreateArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "create", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Create many Friendships.
     * @param {friendshipsCreateManyArgs} args - Arguments to create many Friendships.
     * @example
     * // Create many Friendships
     * const friendships = await prisma.friendships.createMany({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     *     
     */
    createMany<T extends friendshipsCreateManyArgs>(args?: SelectSubset<T, friendshipsCreateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Create many Friendships and returns the data saved in the database.
     * @param {friendshipsCreateManyAndReturnArgs} args - Arguments to create many Friendships.
     * @example
     * // Create many Friendships
     * const friendships = await prisma.friendships.createManyAndReturn({
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Create many Friendships and only return the `id`
     * const friendshipsWithIdOnly = await prisma.friendships.createManyAndReturn({
     *   select: { id: true },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    createManyAndReturn<T extends friendshipsCreateManyAndReturnArgs>(args?: SelectSubset<T, friendshipsCreateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "createManyAndReturn", GlobalOmitOptions>>

    /**
     * Delete a Friendships.
     * @param {friendshipsDeleteArgs} args - Arguments to delete one Friendships.
     * @example
     * // Delete one Friendships
     * const Friendships = await prisma.friendships.delete({
     *   where: {
     *     // ... filter to delete one Friendships
     *   }
     * })
     * 
     */
    delete<T extends friendshipsDeleteArgs>(args: SelectSubset<T, friendshipsDeleteArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "delete", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Update one Friendships.
     * @param {friendshipsUpdateArgs} args - Arguments to update one Friendships.
     * @example
     * // Update one Friendships
     * const friendships = await prisma.friendships.update({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    update<T extends friendshipsUpdateArgs>(args: SelectSubset<T, friendshipsUpdateArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "update", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>

    /**
     * Delete zero or more Friendships.
     * @param {friendshipsDeleteManyArgs} args - Arguments to filter Friendships to delete.
     * @example
     * // Delete a few Friendships
     * const { count } = await prisma.friendships.deleteMany({
     *   where: {
     *     // ... provide filter here
     *   }
     * })
     * 
     */
    deleteMany<T extends friendshipsDeleteManyArgs>(args?: SelectSubset<T, friendshipsDeleteManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Friendships.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {friendshipsUpdateManyArgs} args - Arguments to update one or more rows.
     * @example
     * // Update many Friendships
     * const friendships = await prisma.friendships.updateMany({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: {
     *     // ... provide data here
     *   }
     * })
     * 
     */
    updateMany<T extends friendshipsUpdateManyArgs>(args: SelectSubset<T, friendshipsUpdateManyArgs<ExtArgs>>): Prisma.PrismaPromise<BatchPayload>

    /**
     * Update zero or more Friendships and returns the data updated in the database.
     * @param {friendshipsUpdateManyAndReturnArgs} args - Arguments to update many Friendships.
     * @example
     * // Update many Friendships
     * const friendships = await prisma.friendships.updateManyAndReturn({
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * 
     * // Update zero or more Friendships and only return the `id`
     * const friendshipsWithIdOnly = await prisma.friendships.updateManyAndReturn({
     *   select: { id: true },
     *   where: {
     *     // ... provide filter here
     *   },
     *   data: [
     *     // ... provide data here
     *   ]
     * })
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * 
     */
    updateManyAndReturn<T extends friendshipsUpdateManyAndReturnArgs>(args: SelectSubset<T, friendshipsUpdateManyAndReturnArgs<ExtArgs>>): Prisma.PrismaPromise<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "updateManyAndReturn", GlobalOmitOptions>>

    /**
     * Create or update one Friendships.
     * @param {friendshipsUpsertArgs} args - Arguments to update or create a Friendships.
     * @example
     * // Update or create a Friendships
     * const friendships = await prisma.friendships.upsert({
     *   create: {
     *     // ... data to create a Friendships
     *   },
     *   update: {
     *     // ... in case it already exists, update
     *   },
     *   where: {
     *     // ... the filter for the Friendships we want to update
     *   }
     * })
     */
    upsert<T extends friendshipsUpsertArgs>(args: SelectSubset<T, friendshipsUpsertArgs<ExtArgs>>): Prisma__friendshipsClient<$Result.GetResult<Prisma.$friendshipsPayload<ExtArgs>, T, "upsert", GlobalOmitOptions>, never, ExtArgs, GlobalOmitOptions>


    /**
     * Count the number of Friendships.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {friendshipsCountArgs} args - Arguments to filter Friendships to count.
     * @example
     * // Count the number of Friendships
     * const count = await prisma.friendships.count({
     *   where: {
     *     // ... the filter for the Friendships we want to count
     *   }
     * })
    **/
    count<T extends friendshipsCountArgs>(
      args?: Subset<T, friendshipsCountArgs>,
    ): Prisma.PrismaPromise<
      T extends $Utils.Record<'select', any>
        ? T['select'] extends true
          ? number
          : GetScalarType<T['select'], FriendshipsCountAggregateOutputType>
        : number
    >

    /**
     * Allows you to perform aggregations operations on a Friendships.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {FriendshipsAggregateArgs} args - Select which aggregations you would like to apply and on what fields.
     * @example
     * // Ordered by age ascending
     * // Where email contains prisma.io
     * // Limited to the 10 users
     * const aggregations = await prisma.user.aggregate({
     *   _avg: {
     *     age: true,
     *   },
     *   where: {
     *     email: {
     *       contains: "prisma.io",
     *     },
     *   },
     *   orderBy: {
     *     age: "asc",
     *   },
     *   take: 10,
     * })
    **/
    aggregate<T extends FriendshipsAggregateArgs>(args: Subset<T, FriendshipsAggregateArgs>): Prisma.PrismaPromise<GetFriendshipsAggregateType<T>>

    /**
     * Group by Friendships.
     * Note, that providing `undefined` is treated as the value not being there.
     * Read more here: https://pris.ly/d/null-undefined
     * @param {friendshipsGroupByArgs} args - Group by arguments.
     * @example
     * // Group by city, order by createdAt, get count
     * const result = await prisma.user.groupBy({
     *   by: ['city', 'createdAt'],
     *   orderBy: {
     *     createdAt: true
     *   },
     *   _count: {
     *     _all: true
     *   },
     * })
     * 
    **/
    groupBy<
      T extends friendshipsGroupByArgs,
      HasSelectOrTake extends Or<
        Extends<'skip', Keys<T>>,
        Extends<'take', Keys<T>>
      >,
      OrderByArg extends True extends HasSelectOrTake
        ? { orderBy: friendshipsGroupByArgs['orderBy'] }
        : { orderBy?: friendshipsGroupByArgs['orderBy'] },
      OrderFields extends ExcludeUnderscoreKeys<Keys<MaybeTupleToUnion<T['orderBy']>>>,
      ByFields extends MaybeTupleToUnion<T['by']>,
      ByValid extends Has<ByFields, OrderFields>,
      HavingFields extends GetHavingFields<T['having']>,
      HavingValid extends Has<ByFields, HavingFields>,
      ByEmpty extends T['by'] extends never[] ? True : False,
      InputErrors extends ByEmpty extends True
      ? `Error: "by" must not be empty.`
      : HavingValid extends False
      ? {
          [P in HavingFields]: P extends ByFields
            ? never
            : P extends string
            ? `Error: Field "${P}" used in "having" needs to be provided in "by".`
            : [
                Error,
                'Field ',
                P,
                ` in "having" needs to be provided in "by"`,
              ]
        }[HavingFields]
      : 'take' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "take", you also need to provide "orderBy"'
      : 'skip' extends Keys<T>
      ? 'orderBy' extends Keys<T>
        ? ByValid extends True
          ? {}
          : {
              [P in OrderFields]: P extends ByFields
                ? never
                : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
            }[OrderFields]
        : 'Error: If you provide "skip", you also need to provide "orderBy"'
      : ByValid extends True
      ? {}
      : {
          [P in OrderFields]: P extends ByFields
            ? never
            : `Error: Field "${P}" in "orderBy" needs to be provided in "by"`
        }[OrderFields]
    >(args: SubsetIntersection<T, friendshipsGroupByArgs, OrderByArg> & InputErrors): {} extends InputErrors ? GetFriendshipsGroupByPayload<T> : Prisma.PrismaPromise<InputErrors>
  /**
   * Fields of the friendships model
   */
  readonly fields: friendshipsFieldRefs;
  }

  /**
   * The delegate class that acts as a "Promise-like" for friendships.
   * Why is this prefixed with `Prisma__`?
   * Because we want to prevent naming conflicts as mentioned in
   * https://github.com/prisma/prisma-client-js/issues/707
   */
  export interface Prisma__friendshipsClient<T, Null = never, ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs, GlobalOmitOptions = {}> extends Prisma.PrismaPromise<T> {
    readonly [Symbol.toStringTag]: "PrismaPromise"
    requester<T extends usersDefaultArgs<ExtArgs> = {}>(args?: Subset<T, usersDefaultArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    addressee<T extends usersDefaultArgs<ExtArgs> = {}>(args?: Subset<T, usersDefaultArgs<ExtArgs>>): Prisma__usersClient<$Result.GetResult<Prisma.$usersPayload<ExtArgs>, T, "findUniqueOrThrow", GlobalOmitOptions> | Null, Null, ExtArgs, GlobalOmitOptions>
    /**
     * Attaches callbacks for the resolution and/or rejection of the Promise.
     * @param onfulfilled The callback to execute when the Promise is resolved.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of which ever callback is executed.
     */
    then<TResult1 = T, TResult2 = never>(onfulfilled?: ((value: T) => TResult1 | PromiseLike<TResult1>) | undefined | null, onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | undefined | null): $Utils.JsPromise<TResult1 | TResult2>
    /**
     * Attaches a callback for only the rejection of the Promise.
     * @param onrejected The callback to execute when the Promise is rejected.
     * @returns A Promise for the completion of the callback.
     */
    catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | undefined | null): $Utils.JsPromise<T | TResult>
    /**
     * Attaches a callback that is invoked when the Promise is settled (fulfilled or rejected). The
     * resolved value cannot be modified from the callback.
     * @param onfinally The callback to execute when the Promise is settled (fulfilled or rejected).
     * @returns A Promise for the completion of the callback.
     */
    finally(onfinally?: (() => void) | undefined | null): $Utils.JsPromise<T>
  }




  /**
   * Fields of the friendships model
   */
  interface friendshipsFieldRefs {
    readonly id: FieldRef<"friendships", 'Int'>
    readonly requester_id: FieldRef<"friendships", 'Int'>
    readonly addressee_id: FieldRef<"friendships", 'Int'>
    readonly status: FieldRef<"friendships", 'friendship_status'>
    readonly created_at: FieldRef<"friendships", 'DateTime'>
    readonly updated_at: FieldRef<"friendships", 'DateTime'>
  }
    

  // Custom InputTypes
  /**
   * friendships findUnique
   */
  export type friendshipsFindUniqueArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * Filter, which friendships to fetch.
     */
    where: friendshipsWhereUniqueInput
  }

  /**
   * friendships findUniqueOrThrow
   */
  export type friendshipsFindUniqueOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * Filter, which friendships to fetch.
     */
    where: friendshipsWhereUniqueInput
  }

  /**
   * friendships findFirst
   */
  export type friendshipsFindFirstArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * Filter, which friendships to fetch.
     */
    where?: friendshipsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of friendships to fetch.
     */
    orderBy?: friendshipsOrderByWithRelationInput | friendshipsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for friendships.
     */
    cursor?: friendshipsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` friendships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` friendships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of friendships.
     */
    distinct?: FriendshipsScalarFieldEnum | FriendshipsScalarFieldEnum[]
  }

  /**
   * friendships findFirstOrThrow
   */
  export type friendshipsFindFirstOrThrowArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * Filter, which friendships to fetch.
     */
    where?: friendshipsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of friendships to fetch.
     */
    orderBy?: friendshipsOrderByWithRelationInput | friendshipsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for searching for friendships.
     */
    cursor?: friendshipsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` friendships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` friendships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of friendships.
     */
    distinct?: FriendshipsScalarFieldEnum | FriendshipsScalarFieldEnum[]
  }

  /**
   * friendships findMany
   */
  export type friendshipsFindManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * Filter, which friendships to fetch.
     */
    where?: friendshipsWhereInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/sorting Sorting Docs}
     * 
     * Determine the order of friendships to fetch.
     */
    orderBy?: friendshipsOrderByWithRelationInput | friendshipsOrderByWithRelationInput[]
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination#cursor-based-pagination Cursor Docs}
     * 
     * Sets the position for listing friendships.
     */
    cursor?: friendshipsWhereUniqueInput
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Take `±n` friendships from the position of the cursor.
     */
    take?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/pagination Pagination Docs}
     * 
     * Skip the first `n` friendships.
     */
    skip?: number
    /**
     * {@link https://www.prisma.io/docs/concepts/components/prisma-client/distinct Distinct Docs}
     * 
     * Filter by unique combinations of friendships.
     */
    distinct?: FriendshipsScalarFieldEnum | FriendshipsScalarFieldEnum[]
  }

  /**
   * friendships create
   */
  export type friendshipsCreateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * The data needed to create a friendships.
     */
    data: XOR<friendshipsCreateInput, friendshipsUncheckedCreateInput>
  }

  /**
   * friendships createMany
   */
  export type friendshipsCreateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to create many friendships.
     */
    data: friendshipsCreateManyInput | friendshipsCreateManyInput[]
    skipDuplicates?: boolean
  }

  /**
   * friendships createManyAndReturn
   */
  export type friendshipsCreateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelectCreateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * The data used to create many friendships.
     */
    data: friendshipsCreateManyInput | friendshipsCreateManyInput[]
    skipDuplicates?: boolean
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsIncludeCreateManyAndReturn<ExtArgs> | null
  }

  /**
   * friendships update
   */
  export type friendshipsUpdateArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * The data needed to update a friendships.
     */
    data: XOR<friendshipsUpdateInput, friendshipsUncheckedUpdateInput>
    /**
     * Choose, which friendships to update.
     */
    where: friendshipsWhereUniqueInput
  }

  /**
   * friendships updateMany
   */
  export type friendshipsUpdateManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * The data used to update friendships.
     */
    data: XOR<friendshipsUpdateManyMutationInput, friendshipsUncheckedUpdateManyInput>
    /**
     * Filter which friendships to update
     */
    where?: friendshipsWhereInput
    /**
     * Limit how many friendships to update.
     */
    limit?: number
  }

  /**
   * friendships updateManyAndReturn
   */
  export type friendshipsUpdateManyAndReturnArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelectUpdateManyAndReturn<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * The data used to update friendships.
     */
    data: XOR<friendshipsUpdateManyMutationInput, friendshipsUncheckedUpdateManyInput>
    /**
     * Filter which friendships to update
     */
    where?: friendshipsWhereInput
    /**
     * Limit how many friendships to update.
     */
    limit?: number
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsIncludeUpdateManyAndReturn<ExtArgs> | null
  }

  /**
   * friendships upsert
   */
  export type friendshipsUpsertArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * The filter to search for the friendships to update in case it exists.
     */
    where: friendshipsWhereUniqueInput
    /**
     * In case the friendships found by the `where` argument doesn't exist, create a new friendships with this data.
     */
    create: XOR<friendshipsCreateInput, friendshipsUncheckedCreateInput>
    /**
     * In case the friendships was found with the provided `where` argument, update it with this data.
     */
    update: XOR<friendshipsUpdateInput, friendshipsUncheckedUpdateInput>
  }

  /**
   * friendships delete
   */
  export type friendshipsDeleteArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
    /**
     * Filter which friendships to delete.
     */
    where: friendshipsWhereUniqueInput
  }

  /**
   * friendships deleteMany
   */
  export type friendshipsDeleteManyArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Filter which friendships to delete
     */
    where?: friendshipsWhereInput
    /**
     * Limit how many friendships to delete.
     */
    limit?: number
  }

  /**
   * friendships without action
   */
  export type friendshipsDefaultArgs<ExtArgs extends $Extensions.InternalArgs = $Extensions.DefaultArgs> = {
    /**
     * Select specific fields to fetch from the friendships
     */
    select?: friendshipsSelect<ExtArgs> | null
    /**
     * Omit specific fields from the friendships
     */
    omit?: friendshipsOmit<ExtArgs> | null
    /**
     * Choose, which related nodes to fetch as well
     */
    include?: friendshipsInclude<ExtArgs> | null
  }


  /**
   * Enums
   */

  export const TransactionIsolationLevel: {
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
  };

  export type TransactionIsolationLevel = (typeof TransactionIsolationLevel)[keyof typeof TransactionIsolationLevel]


  export const User_sessionsScalarFieldEnum: {
    id: 'id',
    user_id: 'user_id',
    session_token: 'session_token',
    expires_at: 'expires_at',
    created_at: 'created_at'
  };

  export type User_sessionsScalarFieldEnum = (typeof User_sessionsScalarFieldEnum)[keyof typeof User_sessionsScalarFieldEnum]


  export const Email_verification_codesScalarFieldEnum: {
    id: 'id',
    user_id: 'user_id',
    code_hash: 'code_hash',
    expires_at: 'expires_at',
    created_at: 'created_at',
    used: 'used',
    attempts: 'attempts'
  };

  export type Email_verification_codesScalarFieldEnum = (typeof Email_verification_codesScalarFieldEnum)[keyof typeof Email_verification_codesScalarFieldEnum]


  export const UsersScalarFieldEnum: {
    id: 'id',
    username: 'username',
    email: 'email',
    password_hash: 'password_hash',
    phone: 'phone',
    bio: 'bio',
    next_surf: 'next_surf',
    avatar_url: 'avatar_url',
    github_id: 'github_id',
    role: 'role',
    email_verified: 'email_verified',
    created_at: 'created_at',
    status: 'status',
    deleted_at: 'deleted_at'
  };

  export type UsersScalarFieldEnum = (typeof UsersScalarFieldEnum)[keyof typeof UsersScalarFieldEnum]


  export const ProdcastScalarFieldEnum: {
    user_id: 'user_id',
    pool: 'pool',
    loan: 'loan',
    tc_scheduler: 'tc_scheduler',
    notif: 'notif',
    trustcircle: 'trustcircle',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  export type ProdcastScalarFieldEnum = (typeof ProdcastScalarFieldEnum)[keyof typeof ProdcastScalarFieldEnum]


  export const FriendshipsScalarFieldEnum: {
    id: 'id',
    requester_id: 'requester_id',
    addressee_id: 'addressee_id',
    status: 'status',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  export type FriendshipsScalarFieldEnum = (typeof FriendshipsScalarFieldEnum)[keyof typeof FriendshipsScalarFieldEnum]


  export const SortOrder: {
    asc: 'asc',
    desc: 'desc'
  };

  export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder]


  export const QueryMode: {
    default: 'default',
    insensitive: 'insensitive'
  };

  export type QueryMode = (typeof QueryMode)[keyof typeof QueryMode]


  export const NullsOrder: {
    first: 'first',
    last: 'last'
  };

  export type NullsOrder = (typeof NullsOrder)[keyof typeof NullsOrder]


  /**
   * Field references
   */


  /**
   * Reference to a field of type 'Int'
   */
  export type IntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int'>
    


  /**
   * Reference to a field of type 'Int[]'
   */
  export type ListIntFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Int[]'>
    


  /**
   * Reference to a field of type 'String'
   */
  export type StringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String'>
    


  /**
   * Reference to a field of type 'String[]'
   */
  export type ListStringFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'String[]'>
    


  /**
   * Reference to a field of type 'DateTime'
   */
  export type DateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime'>
    


  /**
   * Reference to a field of type 'DateTime[]'
   */
  export type ListDateTimeFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'DateTime[]'>
    


  /**
   * Reference to a field of type 'Boolean'
   */
  export type BooleanFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Boolean'>
    


  /**
   * Reference to a field of type 'friendship_status'
   */
  export type Enumfriendship_statusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'friendship_status'>
    


  /**
   * Reference to a field of type 'friendship_status[]'
   */
  export type ListEnumfriendship_statusFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'friendship_status[]'>
    


  /**
   * Reference to a field of type 'Float'
   */
  export type FloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float'>
    


  /**
   * Reference to a field of type 'Float[]'
   */
  export type ListFloatFieldRefInput<$PrismaModel> = FieldRefInputType<$PrismaModel, 'Float[]'>
    
  /**
   * Deep Input Types
   */


  export type user_sessionsWhereInput = {
    AND?: user_sessionsWhereInput | user_sessionsWhereInput[]
    OR?: user_sessionsWhereInput[]
    NOT?: user_sessionsWhereInput | user_sessionsWhereInput[]
    id?: IntFilter<"user_sessions"> | number
    user_id?: IntNullableFilter<"user_sessions"> | number | null
    session_token?: StringFilter<"user_sessions"> | string
    expires_at?: DateTimeFilter<"user_sessions"> | Date | string
    created_at?: DateTimeNullableFilter<"user_sessions"> | Date | string | null
    users?: XOR<UsersNullableScalarRelationFilter, usersWhereInput> | null
  }

  export type user_sessionsOrderByWithRelationInput = {
    id?: SortOrder
    user_id?: SortOrderInput | SortOrder
    session_token?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrderInput | SortOrder
    users?: usersOrderByWithRelationInput
  }

  export type user_sessionsWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    session_token?: string
    AND?: user_sessionsWhereInput | user_sessionsWhereInput[]
    OR?: user_sessionsWhereInput[]
    NOT?: user_sessionsWhereInput | user_sessionsWhereInput[]
    user_id?: IntNullableFilter<"user_sessions"> | number | null
    expires_at?: DateTimeFilter<"user_sessions"> | Date | string
    created_at?: DateTimeNullableFilter<"user_sessions"> | Date | string | null
    users?: XOR<UsersNullableScalarRelationFilter, usersWhereInput> | null
  }, "id" | "session_token">

  export type user_sessionsOrderByWithAggregationInput = {
    id?: SortOrder
    user_id?: SortOrderInput | SortOrder
    session_token?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrderInput | SortOrder
    _count?: user_sessionsCountOrderByAggregateInput
    _avg?: user_sessionsAvgOrderByAggregateInput
    _max?: user_sessionsMaxOrderByAggregateInput
    _min?: user_sessionsMinOrderByAggregateInput
    _sum?: user_sessionsSumOrderByAggregateInput
  }

  export type user_sessionsScalarWhereWithAggregatesInput = {
    AND?: user_sessionsScalarWhereWithAggregatesInput | user_sessionsScalarWhereWithAggregatesInput[]
    OR?: user_sessionsScalarWhereWithAggregatesInput[]
    NOT?: user_sessionsScalarWhereWithAggregatesInput | user_sessionsScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"user_sessions"> | number
    user_id?: IntNullableWithAggregatesFilter<"user_sessions"> | number | null
    session_token?: StringWithAggregatesFilter<"user_sessions"> | string
    expires_at?: DateTimeWithAggregatesFilter<"user_sessions"> | Date | string
    created_at?: DateTimeNullableWithAggregatesFilter<"user_sessions"> | Date | string | null
  }

  export type email_verification_codesWhereInput = {
    AND?: email_verification_codesWhereInput | email_verification_codesWhereInput[]
    OR?: email_verification_codesWhereInput[]
    NOT?: email_verification_codesWhereInput | email_verification_codesWhereInput[]
    id?: IntFilter<"email_verification_codes"> | number
    user_id?: IntFilter<"email_verification_codes"> | number
    code_hash?: StringFilter<"email_verification_codes"> | string
    expires_at?: DateTimeFilter<"email_verification_codes"> | Date | string
    created_at?: DateTimeFilter<"email_verification_codes"> | Date | string
    used?: BoolFilter<"email_verification_codes"> | boolean
    attempts?: IntFilter<"email_verification_codes"> | number
    user?: XOR<UsersScalarRelationFilter, usersWhereInput>
  }

  export type email_verification_codesOrderByWithRelationInput = {
    id?: SortOrder
    user_id?: SortOrder
    code_hash?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
    used?: SortOrder
    attempts?: SortOrder
    user?: usersOrderByWithRelationInput
  }

  export type email_verification_codesWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    AND?: email_verification_codesWhereInput | email_verification_codesWhereInput[]
    OR?: email_verification_codesWhereInput[]
    NOT?: email_verification_codesWhereInput | email_verification_codesWhereInput[]
    user_id?: IntFilter<"email_verification_codes"> | number
    code_hash?: StringFilter<"email_verification_codes"> | string
    expires_at?: DateTimeFilter<"email_verification_codes"> | Date | string
    created_at?: DateTimeFilter<"email_verification_codes"> | Date | string
    used?: BoolFilter<"email_verification_codes"> | boolean
    attempts?: IntFilter<"email_verification_codes"> | number
    user?: XOR<UsersScalarRelationFilter, usersWhereInput>
  }, "id">

  export type email_verification_codesOrderByWithAggregationInput = {
    id?: SortOrder
    user_id?: SortOrder
    code_hash?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
    used?: SortOrder
    attempts?: SortOrder
    _count?: email_verification_codesCountOrderByAggregateInput
    _avg?: email_verification_codesAvgOrderByAggregateInput
    _max?: email_verification_codesMaxOrderByAggregateInput
    _min?: email_verification_codesMinOrderByAggregateInput
    _sum?: email_verification_codesSumOrderByAggregateInput
  }

  export type email_verification_codesScalarWhereWithAggregatesInput = {
    AND?: email_verification_codesScalarWhereWithAggregatesInput | email_verification_codesScalarWhereWithAggregatesInput[]
    OR?: email_verification_codesScalarWhereWithAggregatesInput[]
    NOT?: email_verification_codesScalarWhereWithAggregatesInput | email_verification_codesScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"email_verification_codes"> | number
    user_id?: IntWithAggregatesFilter<"email_verification_codes"> | number
    code_hash?: StringWithAggregatesFilter<"email_verification_codes"> | string
    expires_at?: DateTimeWithAggregatesFilter<"email_verification_codes"> | Date | string
    created_at?: DateTimeWithAggregatesFilter<"email_verification_codes"> | Date | string
    used?: BoolWithAggregatesFilter<"email_verification_codes"> | boolean
    attempts?: IntWithAggregatesFilter<"email_verification_codes"> | number
  }

  export type usersWhereInput = {
    AND?: usersWhereInput | usersWhereInput[]
    OR?: usersWhereInput[]
    NOT?: usersWhereInput | usersWhereInput[]
    id?: IntFilter<"users"> | number
    username?: StringFilter<"users"> | string
    email?: StringNullableFilter<"users"> | string | null
    password_hash?: StringNullableFilter<"users"> | string | null
    phone?: StringNullableFilter<"users"> | string | null
    bio?: StringNullableFilter<"users"> | string | null
    next_surf?: StringNullableFilter<"users"> | string | null
    avatar_url?: StringNullableFilter<"users"> | string | null
    github_id?: StringNullableFilter<"users"> | string | null
    role?: StringFilter<"users"> | string
    email_verified?: BoolFilter<"users"> | boolean
    created_at?: DateTimeFilter<"users"> | Date | string
    status?: StringFilter<"users"> | string
    deleted_at?: DateTimeNullableFilter<"users"> | Date | string | null
    user_sessions?: User_sessionsListRelationFilter
    email_verification_codes?: Email_verification_codesListRelationFilter
    sent_friend_requests?: FriendshipsListRelationFilter
    received_friend_requests?: FriendshipsListRelationFilter
  }

  export type usersOrderByWithRelationInput = {
    id?: SortOrder
    username?: SortOrder
    email?: SortOrderInput | SortOrder
    password_hash?: SortOrderInput | SortOrder
    phone?: SortOrderInput | SortOrder
    bio?: SortOrderInput | SortOrder
    next_surf?: SortOrderInput | SortOrder
    avatar_url?: SortOrderInput | SortOrder
    github_id?: SortOrderInput | SortOrder
    role?: SortOrder
    email_verified?: SortOrder
    created_at?: SortOrder
    status?: SortOrder
    deleted_at?: SortOrderInput | SortOrder
    user_sessions?: user_sessionsOrderByRelationAggregateInput
    email_verification_codes?: email_verification_codesOrderByRelationAggregateInput
    sent_friend_requests?: friendshipsOrderByRelationAggregateInput
    received_friend_requests?: friendshipsOrderByRelationAggregateInput
  }

  export type usersWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    username?: string
    email?: string
    github_id?: string
    AND?: usersWhereInput | usersWhereInput[]
    OR?: usersWhereInput[]
    NOT?: usersWhereInput | usersWhereInput[]
    password_hash?: StringNullableFilter<"users"> | string | null
    phone?: StringNullableFilter<"users"> | string | null
    bio?: StringNullableFilter<"users"> | string | null
    next_surf?: StringNullableFilter<"users"> | string | null
    avatar_url?: StringNullableFilter<"users"> | string | null
    role?: StringFilter<"users"> | string
    email_verified?: BoolFilter<"users"> | boolean
    created_at?: DateTimeFilter<"users"> | Date | string
    status?: StringFilter<"users"> | string
    deleted_at?: DateTimeNullableFilter<"users"> | Date | string | null
    user_sessions?: User_sessionsListRelationFilter
    email_verification_codes?: Email_verification_codesListRelationFilter
    sent_friend_requests?: FriendshipsListRelationFilter
    received_friend_requests?: FriendshipsListRelationFilter
  }, "id" | "username" | "email" | "github_id">

  export type usersOrderByWithAggregationInput = {
    id?: SortOrder
    username?: SortOrder
    email?: SortOrderInput | SortOrder
    password_hash?: SortOrderInput | SortOrder
    phone?: SortOrderInput | SortOrder
    bio?: SortOrderInput | SortOrder
    next_surf?: SortOrderInput | SortOrder
    avatar_url?: SortOrderInput | SortOrder
    github_id?: SortOrderInput | SortOrder
    role?: SortOrder
    email_verified?: SortOrder
    created_at?: SortOrder
    status?: SortOrder
    deleted_at?: SortOrderInput | SortOrder
    _count?: usersCountOrderByAggregateInput
    _avg?: usersAvgOrderByAggregateInput
    _max?: usersMaxOrderByAggregateInput
    _min?: usersMinOrderByAggregateInput
    _sum?: usersSumOrderByAggregateInput
  }

  export type usersScalarWhereWithAggregatesInput = {
    AND?: usersScalarWhereWithAggregatesInput | usersScalarWhereWithAggregatesInput[]
    OR?: usersScalarWhereWithAggregatesInput[]
    NOT?: usersScalarWhereWithAggregatesInput | usersScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"users"> | number
    username?: StringWithAggregatesFilter<"users"> | string
    email?: StringNullableWithAggregatesFilter<"users"> | string | null
    password_hash?: StringNullableWithAggregatesFilter<"users"> | string | null
    phone?: StringNullableWithAggregatesFilter<"users"> | string | null
    bio?: StringNullableWithAggregatesFilter<"users"> | string | null
    next_surf?: StringNullableWithAggregatesFilter<"users"> | string | null
    avatar_url?: StringNullableWithAggregatesFilter<"users"> | string | null
    github_id?: StringNullableWithAggregatesFilter<"users"> | string | null
    role?: StringWithAggregatesFilter<"users"> | string
    email_verified?: BoolWithAggregatesFilter<"users"> | boolean
    created_at?: DateTimeWithAggregatesFilter<"users"> | Date | string
    status?: StringWithAggregatesFilter<"users"> | string
    deleted_at?: DateTimeNullableWithAggregatesFilter<"users"> | Date | string | null
  }

  export type ProdcastWhereInput = {
    AND?: ProdcastWhereInput | ProdcastWhereInput[]
    OR?: ProdcastWhereInput[]
    NOT?: ProdcastWhereInput | ProdcastWhereInput[]
    user_id?: IntFilter<"Prodcast"> | number
    pool?: BoolFilter<"Prodcast"> | boolean
    loan?: BoolFilter<"Prodcast"> | boolean
    tc_scheduler?: BoolFilter<"Prodcast"> | boolean
    notif?: BoolFilter<"Prodcast"> | boolean
    trustcircle?: BoolFilter<"Prodcast"> | boolean
    created_at?: DateTimeFilter<"Prodcast"> | Date | string
    updated_at?: DateTimeFilter<"Prodcast"> | Date | string
  }

  export type ProdcastOrderByWithRelationInput = {
    user_id?: SortOrder
    pool?: SortOrder
    loan?: SortOrder
    tc_scheduler?: SortOrder
    notif?: SortOrder
    trustcircle?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type ProdcastWhereUniqueInput = Prisma.AtLeast<{
    user_id?: number
    AND?: ProdcastWhereInput | ProdcastWhereInput[]
    OR?: ProdcastWhereInput[]
    NOT?: ProdcastWhereInput | ProdcastWhereInput[]
    pool?: BoolFilter<"Prodcast"> | boolean
    loan?: BoolFilter<"Prodcast"> | boolean
    tc_scheduler?: BoolFilter<"Prodcast"> | boolean
    notif?: BoolFilter<"Prodcast"> | boolean
    trustcircle?: BoolFilter<"Prodcast"> | boolean
    created_at?: DateTimeFilter<"Prodcast"> | Date | string
    updated_at?: DateTimeFilter<"Prodcast"> | Date | string
  }, "user_id">

  export type ProdcastOrderByWithAggregationInput = {
    user_id?: SortOrder
    pool?: SortOrder
    loan?: SortOrder
    tc_scheduler?: SortOrder
    notif?: SortOrder
    trustcircle?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
    _count?: ProdcastCountOrderByAggregateInput
    _avg?: ProdcastAvgOrderByAggregateInput
    _max?: ProdcastMaxOrderByAggregateInput
    _min?: ProdcastMinOrderByAggregateInput
    _sum?: ProdcastSumOrderByAggregateInput
  }

  export type ProdcastScalarWhereWithAggregatesInput = {
    AND?: ProdcastScalarWhereWithAggregatesInput | ProdcastScalarWhereWithAggregatesInput[]
    OR?: ProdcastScalarWhereWithAggregatesInput[]
    NOT?: ProdcastScalarWhereWithAggregatesInput | ProdcastScalarWhereWithAggregatesInput[]
    user_id?: IntWithAggregatesFilter<"Prodcast"> | number
    pool?: BoolWithAggregatesFilter<"Prodcast"> | boolean
    loan?: BoolWithAggregatesFilter<"Prodcast"> | boolean
    tc_scheduler?: BoolWithAggregatesFilter<"Prodcast"> | boolean
    notif?: BoolWithAggregatesFilter<"Prodcast"> | boolean
    trustcircle?: BoolWithAggregatesFilter<"Prodcast"> | boolean
    created_at?: DateTimeWithAggregatesFilter<"Prodcast"> | Date | string
    updated_at?: DateTimeWithAggregatesFilter<"Prodcast"> | Date | string
  }

  export type friendshipsWhereInput = {
    AND?: friendshipsWhereInput | friendshipsWhereInput[]
    OR?: friendshipsWhereInput[]
    NOT?: friendshipsWhereInput | friendshipsWhereInput[]
    id?: IntFilter<"friendships"> | number
    requester_id?: IntFilter<"friendships"> | number
    addressee_id?: IntFilter<"friendships"> | number
    status?: Enumfriendship_statusFilter<"friendships"> | $Enums.friendship_status
    created_at?: DateTimeFilter<"friendships"> | Date | string
    updated_at?: DateTimeFilter<"friendships"> | Date | string
    requester?: XOR<UsersScalarRelationFilter, usersWhereInput>
    addressee?: XOR<UsersScalarRelationFilter, usersWhereInput>
  }

  export type friendshipsOrderByWithRelationInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
    status?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
    requester?: usersOrderByWithRelationInput
    addressee?: usersOrderByWithRelationInput
  }

  export type friendshipsWhereUniqueInput = Prisma.AtLeast<{
    id?: number
    requester_id_addressee_id?: friendshipsRequester_idAddressee_idCompoundUniqueInput
    AND?: friendshipsWhereInput | friendshipsWhereInput[]
    OR?: friendshipsWhereInput[]
    NOT?: friendshipsWhereInput | friendshipsWhereInput[]
    requester_id?: IntFilter<"friendships"> | number
    addressee_id?: IntFilter<"friendships"> | number
    status?: Enumfriendship_statusFilter<"friendships"> | $Enums.friendship_status
    created_at?: DateTimeFilter<"friendships"> | Date | string
    updated_at?: DateTimeFilter<"friendships"> | Date | string
    requester?: XOR<UsersScalarRelationFilter, usersWhereInput>
    addressee?: XOR<UsersScalarRelationFilter, usersWhereInput>
  }, "id" | "requester_id_addressee_id">

  export type friendshipsOrderByWithAggregationInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
    status?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
    _count?: friendshipsCountOrderByAggregateInput
    _avg?: friendshipsAvgOrderByAggregateInput
    _max?: friendshipsMaxOrderByAggregateInput
    _min?: friendshipsMinOrderByAggregateInput
    _sum?: friendshipsSumOrderByAggregateInput
  }

  export type friendshipsScalarWhereWithAggregatesInput = {
    AND?: friendshipsScalarWhereWithAggregatesInput | friendshipsScalarWhereWithAggregatesInput[]
    OR?: friendshipsScalarWhereWithAggregatesInput[]
    NOT?: friendshipsScalarWhereWithAggregatesInput | friendshipsScalarWhereWithAggregatesInput[]
    id?: IntWithAggregatesFilter<"friendships"> | number
    requester_id?: IntWithAggregatesFilter<"friendships"> | number
    addressee_id?: IntWithAggregatesFilter<"friendships"> | number
    status?: Enumfriendship_statusWithAggregatesFilter<"friendships"> | $Enums.friendship_status
    created_at?: DateTimeWithAggregatesFilter<"friendships"> | Date | string
    updated_at?: DateTimeWithAggregatesFilter<"friendships"> | Date | string
  }

  export type user_sessionsCreateInput = {
    session_token: string
    expires_at: Date | string
    created_at?: Date | string | null
    users?: usersCreateNestedOneWithoutUser_sessionsInput
  }

  export type user_sessionsUncheckedCreateInput = {
    id?: number
    user_id?: number | null
    session_token: string
    expires_at: Date | string
    created_at?: Date | string | null
  }

  export type user_sessionsUpdateInput = {
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    users?: usersUpdateOneWithoutUser_sessionsNestedInput
  }

  export type user_sessionsUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    user_id?: NullableIntFieldUpdateOperationsInput | number | null
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type user_sessionsCreateManyInput = {
    id?: number
    user_id?: number | null
    session_token: string
    expires_at: Date | string
    created_at?: Date | string | null
  }

  export type user_sessionsUpdateManyMutationInput = {
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type user_sessionsUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    user_id?: NullableIntFieldUpdateOperationsInput | number | null
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type email_verification_codesCreateInput = {
    code_hash: string
    expires_at: Date | string
    created_at?: Date | string
    used?: boolean
    attempts?: number
    user: usersCreateNestedOneWithoutEmail_verification_codesInput
  }

  export type email_verification_codesUncheckedCreateInput = {
    id?: number
    user_id: number
    code_hash: string
    expires_at: Date | string
    created_at?: Date | string
    used?: boolean
    attempts?: number
  }

  export type email_verification_codesUpdateInput = {
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
    user?: usersUpdateOneRequiredWithoutEmail_verification_codesNestedInput
  }

  export type email_verification_codesUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    user_id?: IntFieldUpdateOperationsInput | number
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
  }

  export type email_verification_codesCreateManyInput = {
    id?: number
    user_id: number
    code_hash: string
    expires_at: Date | string
    created_at?: Date | string
    used?: boolean
    attempts?: number
  }

  export type email_verification_codesUpdateManyMutationInput = {
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
  }

  export type email_verification_codesUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    user_id?: IntFieldUpdateOperationsInput | number
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
  }

  export type usersCreateInput = {
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsCreateNestedManyWithoutUsersInput
    email_verification_codes?: email_verification_codesCreateNestedManyWithoutUserInput
    sent_friend_requests?: friendshipsCreateNestedManyWithoutRequesterInput
    received_friend_requests?: friendshipsCreateNestedManyWithoutAddresseeInput
  }

  export type usersUncheckedCreateInput = {
    id?: number
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsUncheckedCreateNestedManyWithoutUsersInput
    email_verification_codes?: email_verification_codesUncheckedCreateNestedManyWithoutUserInput
    sent_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutRequesterInput
    received_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutAddresseeInput
  }

  export type usersUpdateInput = {
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUpdateManyWithoutUsersNestedInput
    email_verification_codes?: email_verification_codesUpdateManyWithoutUserNestedInput
    sent_friend_requests?: friendshipsUpdateManyWithoutRequesterNestedInput
    received_friend_requests?: friendshipsUpdateManyWithoutAddresseeNestedInput
  }

  export type usersUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUncheckedUpdateManyWithoutUsersNestedInput
    email_verification_codes?: email_verification_codesUncheckedUpdateManyWithoutUserNestedInput
    sent_friend_requests?: friendshipsUncheckedUpdateManyWithoutRequesterNestedInput
    received_friend_requests?: friendshipsUncheckedUpdateManyWithoutAddresseeNestedInput
  }

  export type usersCreateManyInput = {
    id?: number
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
  }

  export type usersUpdateManyMutationInput = {
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type usersUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type ProdcastCreateInput = {
    user_id: number
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type ProdcastUncheckedCreateInput = {
    user_id: number
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type ProdcastUpdateInput = {
    user_id?: IntFieldUpdateOperationsInput | number
    pool?: BoolFieldUpdateOperationsInput | boolean
    loan?: BoolFieldUpdateOperationsInput | boolean
    tc_scheduler?: BoolFieldUpdateOperationsInput | boolean
    notif?: BoolFieldUpdateOperationsInput | boolean
    trustcircle?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProdcastUncheckedUpdateInput = {
    user_id?: IntFieldUpdateOperationsInput | number
    pool?: BoolFieldUpdateOperationsInput | boolean
    loan?: BoolFieldUpdateOperationsInput | boolean
    tc_scheduler?: BoolFieldUpdateOperationsInput | boolean
    notif?: BoolFieldUpdateOperationsInput | boolean
    trustcircle?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProdcastCreateManyInput = {
    user_id: number
    pool?: boolean
    loan?: boolean
    tc_scheduler?: boolean
    notif?: boolean
    trustcircle?: boolean
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type ProdcastUpdateManyMutationInput = {
    user_id?: IntFieldUpdateOperationsInput | number
    pool?: BoolFieldUpdateOperationsInput | boolean
    loan?: BoolFieldUpdateOperationsInput | boolean
    tc_scheduler?: BoolFieldUpdateOperationsInput | boolean
    notif?: BoolFieldUpdateOperationsInput | boolean
    trustcircle?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type ProdcastUncheckedUpdateManyInput = {
    user_id?: IntFieldUpdateOperationsInput | number
    pool?: BoolFieldUpdateOperationsInput | boolean
    loan?: BoolFieldUpdateOperationsInput | boolean
    tc_scheduler?: BoolFieldUpdateOperationsInput | boolean
    notif?: BoolFieldUpdateOperationsInput | boolean
    trustcircle?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type friendshipsCreateInput = {
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
    requester: usersCreateNestedOneWithoutSent_friend_requestsInput
    addressee: usersCreateNestedOneWithoutReceived_friend_requestsInput
  }

  export type friendshipsUncheckedCreateInput = {
    id?: number
    requester_id: number
    addressee_id: number
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type friendshipsUpdateInput = {
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    requester?: usersUpdateOneRequiredWithoutSent_friend_requestsNestedInput
    addressee?: usersUpdateOneRequiredWithoutReceived_friend_requestsNestedInput
  }

  export type friendshipsUncheckedUpdateInput = {
    id?: IntFieldUpdateOperationsInput | number
    requester_id?: IntFieldUpdateOperationsInput | number
    addressee_id?: IntFieldUpdateOperationsInput | number
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type friendshipsCreateManyInput = {
    id?: number
    requester_id: number
    addressee_id: number
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type friendshipsUpdateManyMutationInput = {
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type friendshipsUncheckedUpdateManyInput = {
    id?: IntFieldUpdateOperationsInput | number
    requester_id?: IntFieldUpdateOperationsInput | number
    addressee_id?: IntFieldUpdateOperationsInput | number
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type IntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type IntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type StringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type DateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type DateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type UsersNullableScalarRelationFilter = {
    is?: usersWhereInput | null
    isNot?: usersWhereInput | null
  }

  export type SortOrderInput = {
    sort: SortOrder
    nulls?: NullsOrder
  }

  export type user_sessionsCountOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    session_token?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
  }

  export type user_sessionsAvgOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
  }

  export type user_sessionsMaxOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    session_token?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
  }

  export type user_sessionsMinOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    session_token?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
  }

  export type user_sessionsSumOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
  }

  export type IntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type IntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type StringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type DateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type DateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type BoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type UsersScalarRelationFilter = {
    is?: usersWhereInput
    isNot?: usersWhereInput
  }

  export type email_verification_codesCountOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    code_hash?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
    used?: SortOrder
    attempts?: SortOrder
  }

  export type email_verification_codesAvgOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    attempts?: SortOrder
  }

  export type email_verification_codesMaxOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    code_hash?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
    used?: SortOrder
    attempts?: SortOrder
  }

  export type email_verification_codesMinOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    code_hash?: SortOrder
    expires_at?: SortOrder
    created_at?: SortOrder
    used?: SortOrder
    attempts?: SortOrder
  }

  export type email_verification_codesSumOrderByAggregateInput = {
    id?: SortOrder
    user_id?: SortOrder
    attempts?: SortOrder
  }

  export type BoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type StringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type User_sessionsListRelationFilter = {
    every?: user_sessionsWhereInput
    some?: user_sessionsWhereInput
    none?: user_sessionsWhereInput
  }

  export type Email_verification_codesListRelationFilter = {
    every?: email_verification_codesWhereInput
    some?: email_verification_codesWhereInput
    none?: email_verification_codesWhereInput
  }

  export type FriendshipsListRelationFilter = {
    every?: friendshipsWhereInput
    some?: friendshipsWhereInput
    none?: friendshipsWhereInput
  }

  export type user_sessionsOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type email_verification_codesOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type friendshipsOrderByRelationAggregateInput = {
    _count?: SortOrder
  }

  export type usersCountOrderByAggregateInput = {
    id?: SortOrder
    username?: SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    phone?: SortOrder
    bio?: SortOrder
    next_surf?: SortOrder
    avatar_url?: SortOrder
    github_id?: SortOrder
    role?: SortOrder
    email_verified?: SortOrder
    created_at?: SortOrder
    status?: SortOrder
    deleted_at?: SortOrder
  }

  export type usersAvgOrderByAggregateInput = {
    id?: SortOrder
  }

  export type usersMaxOrderByAggregateInput = {
    id?: SortOrder
    username?: SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    phone?: SortOrder
    bio?: SortOrder
    next_surf?: SortOrder
    avatar_url?: SortOrder
    github_id?: SortOrder
    role?: SortOrder
    email_verified?: SortOrder
    created_at?: SortOrder
    status?: SortOrder
    deleted_at?: SortOrder
  }

  export type usersMinOrderByAggregateInput = {
    id?: SortOrder
    username?: SortOrder
    email?: SortOrder
    password_hash?: SortOrder
    phone?: SortOrder
    bio?: SortOrder
    next_surf?: SortOrder
    avatar_url?: SortOrder
    github_id?: SortOrder
    role?: SortOrder
    email_verified?: SortOrder
    created_at?: SortOrder
    status?: SortOrder
    deleted_at?: SortOrder
  }

  export type usersSumOrderByAggregateInput = {
    id?: SortOrder
  }

  export type StringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    mode?: QueryMode
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type ProdcastCountOrderByAggregateInput = {
    user_id?: SortOrder
    pool?: SortOrder
    loan?: SortOrder
    tc_scheduler?: SortOrder
    notif?: SortOrder
    trustcircle?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type ProdcastAvgOrderByAggregateInput = {
    user_id?: SortOrder
  }

  export type ProdcastMaxOrderByAggregateInput = {
    user_id?: SortOrder
    pool?: SortOrder
    loan?: SortOrder
    tc_scheduler?: SortOrder
    notif?: SortOrder
    trustcircle?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type ProdcastMinOrderByAggregateInput = {
    user_id?: SortOrder
    pool?: SortOrder
    loan?: SortOrder
    tc_scheduler?: SortOrder
    notif?: SortOrder
    trustcircle?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type ProdcastSumOrderByAggregateInput = {
    user_id?: SortOrder
  }

  export type Enumfriendship_statusFilter<$PrismaModel = never> = {
    equals?: $Enums.friendship_status | Enumfriendship_statusFieldRefInput<$PrismaModel>
    in?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    notIn?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    not?: NestedEnumfriendship_statusFilter<$PrismaModel> | $Enums.friendship_status
  }

  export type friendshipsRequester_idAddressee_idCompoundUniqueInput = {
    requester_id: number
    addressee_id: number
  }

  export type friendshipsCountOrderByAggregateInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
    status?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type friendshipsAvgOrderByAggregateInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
  }

  export type friendshipsMaxOrderByAggregateInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
    status?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type friendshipsMinOrderByAggregateInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
    status?: SortOrder
    created_at?: SortOrder
    updated_at?: SortOrder
  }

  export type friendshipsSumOrderByAggregateInput = {
    id?: SortOrder
    requester_id?: SortOrder
    addressee_id?: SortOrder
  }

  export type Enumfriendship_statusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.friendship_status | Enumfriendship_statusFieldRefInput<$PrismaModel>
    in?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    notIn?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    not?: NestedEnumfriendship_statusWithAggregatesFilter<$PrismaModel> | $Enums.friendship_status
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumfriendship_statusFilter<$PrismaModel>
    _max?: NestedEnumfriendship_statusFilter<$PrismaModel>
  }

  export type usersCreateNestedOneWithoutUser_sessionsInput = {
    create?: XOR<usersCreateWithoutUser_sessionsInput, usersUncheckedCreateWithoutUser_sessionsInput>
    connectOrCreate?: usersCreateOrConnectWithoutUser_sessionsInput
    connect?: usersWhereUniqueInput
  }

  export type StringFieldUpdateOperationsInput = {
    set?: string
  }

  export type DateTimeFieldUpdateOperationsInput = {
    set?: Date | string
  }

  export type NullableDateTimeFieldUpdateOperationsInput = {
    set?: Date | string | null
  }

  export type usersUpdateOneWithoutUser_sessionsNestedInput = {
    create?: XOR<usersCreateWithoutUser_sessionsInput, usersUncheckedCreateWithoutUser_sessionsInput>
    connectOrCreate?: usersCreateOrConnectWithoutUser_sessionsInput
    upsert?: usersUpsertWithoutUser_sessionsInput
    disconnect?: usersWhereInput | boolean
    delete?: usersWhereInput | boolean
    connect?: usersWhereUniqueInput
    update?: XOR<XOR<usersUpdateToOneWithWhereWithoutUser_sessionsInput, usersUpdateWithoutUser_sessionsInput>, usersUncheckedUpdateWithoutUser_sessionsInput>
  }

  export type IntFieldUpdateOperationsInput = {
    set?: number
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type NullableIntFieldUpdateOperationsInput = {
    set?: number | null
    increment?: number
    decrement?: number
    multiply?: number
    divide?: number
  }

  export type usersCreateNestedOneWithoutEmail_verification_codesInput = {
    create?: XOR<usersCreateWithoutEmail_verification_codesInput, usersUncheckedCreateWithoutEmail_verification_codesInput>
    connectOrCreate?: usersCreateOrConnectWithoutEmail_verification_codesInput
    connect?: usersWhereUniqueInput
  }

  export type BoolFieldUpdateOperationsInput = {
    set?: boolean
  }

  export type usersUpdateOneRequiredWithoutEmail_verification_codesNestedInput = {
    create?: XOR<usersCreateWithoutEmail_verification_codesInput, usersUncheckedCreateWithoutEmail_verification_codesInput>
    connectOrCreate?: usersCreateOrConnectWithoutEmail_verification_codesInput
    upsert?: usersUpsertWithoutEmail_verification_codesInput
    connect?: usersWhereUniqueInput
    update?: XOR<XOR<usersUpdateToOneWithWhereWithoutEmail_verification_codesInput, usersUpdateWithoutEmail_verification_codesInput>, usersUncheckedUpdateWithoutEmail_verification_codesInput>
  }

  export type user_sessionsCreateNestedManyWithoutUsersInput = {
    create?: XOR<user_sessionsCreateWithoutUsersInput, user_sessionsUncheckedCreateWithoutUsersInput> | user_sessionsCreateWithoutUsersInput[] | user_sessionsUncheckedCreateWithoutUsersInput[]
    connectOrCreate?: user_sessionsCreateOrConnectWithoutUsersInput | user_sessionsCreateOrConnectWithoutUsersInput[]
    createMany?: user_sessionsCreateManyUsersInputEnvelope
    connect?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
  }

  export type email_verification_codesCreateNestedManyWithoutUserInput = {
    create?: XOR<email_verification_codesCreateWithoutUserInput, email_verification_codesUncheckedCreateWithoutUserInput> | email_verification_codesCreateWithoutUserInput[] | email_verification_codesUncheckedCreateWithoutUserInput[]
    connectOrCreate?: email_verification_codesCreateOrConnectWithoutUserInput | email_verification_codesCreateOrConnectWithoutUserInput[]
    createMany?: email_verification_codesCreateManyUserInputEnvelope
    connect?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
  }

  export type friendshipsCreateNestedManyWithoutRequesterInput = {
    create?: XOR<friendshipsCreateWithoutRequesterInput, friendshipsUncheckedCreateWithoutRequesterInput> | friendshipsCreateWithoutRequesterInput[] | friendshipsUncheckedCreateWithoutRequesterInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutRequesterInput | friendshipsCreateOrConnectWithoutRequesterInput[]
    createMany?: friendshipsCreateManyRequesterInputEnvelope
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
  }

  export type friendshipsCreateNestedManyWithoutAddresseeInput = {
    create?: XOR<friendshipsCreateWithoutAddresseeInput, friendshipsUncheckedCreateWithoutAddresseeInput> | friendshipsCreateWithoutAddresseeInput[] | friendshipsUncheckedCreateWithoutAddresseeInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutAddresseeInput | friendshipsCreateOrConnectWithoutAddresseeInput[]
    createMany?: friendshipsCreateManyAddresseeInputEnvelope
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
  }

  export type user_sessionsUncheckedCreateNestedManyWithoutUsersInput = {
    create?: XOR<user_sessionsCreateWithoutUsersInput, user_sessionsUncheckedCreateWithoutUsersInput> | user_sessionsCreateWithoutUsersInput[] | user_sessionsUncheckedCreateWithoutUsersInput[]
    connectOrCreate?: user_sessionsCreateOrConnectWithoutUsersInput | user_sessionsCreateOrConnectWithoutUsersInput[]
    createMany?: user_sessionsCreateManyUsersInputEnvelope
    connect?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
  }

  export type email_verification_codesUncheckedCreateNestedManyWithoutUserInput = {
    create?: XOR<email_verification_codesCreateWithoutUserInput, email_verification_codesUncheckedCreateWithoutUserInput> | email_verification_codesCreateWithoutUserInput[] | email_verification_codesUncheckedCreateWithoutUserInput[]
    connectOrCreate?: email_verification_codesCreateOrConnectWithoutUserInput | email_verification_codesCreateOrConnectWithoutUserInput[]
    createMany?: email_verification_codesCreateManyUserInputEnvelope
    connect?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
  }

  export type friendshipsUncheckedCreateNestedManyWithoutRequesterInput = {
    create?: XOR<friendshipsCreateWithoutRequesterInput, friendshipsUncheckedCreateWithoutRequesterInput> | friendshipsCreateWithoutRequesterInput[] | friendshipsUncheckedCreateWithoutRequesterInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutRequesterInput | friendshipsCreateOrConnectWithoutRequesterInput[]
    createMany?: friendshipsCreateManyRequesterInputEnvelope
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
  }

  export type friendshipsUncheckedCreateNestedManyWithoutAddresseeInput = {
    create?: XOR<friendshipsCreateWithoutAddresseeInput, friendshipsUncheckedCreateWithoutAddresseeInput> | friendshipsCreateWithoutAddresseeInput[] | friendshipsUncheckedCreateWithoutAddresseeInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutAddresseeInput | friendshipsCreateOrConnectWithoutAddresseeInput[]
    createMany?: friendshipsCreateManyAddresseeInputEnvelope
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
  }

  export type NullableStringFieldUpdateOperationsInput = {
    set?: string | null
  }

  export type user_sessionsUpdateManyWithoutUsersNestedInput = {
    create?: XOR<user_sessionsCreateWithoutUsersInput, user_sessionsUncheckedCreateWithoutUsersInput> | user_sessionsCreateWithoutUsersInput[] | user_sessionsUncheckedCreateWithoutUsersInput[]
    connectOrCreate?: user_sessionsCreateOrConnectWithoutUsersInput | user_sessionsCreateOrConnectWithoutUsersInput[]
    upsert?: user_sessionsUpsertWithWhereUniqueWithoutUsersInput | user_sessionsUpsertWithWhereUniqueWithoutUsersInput[]
    createMany?: user_sessionsCreateManyUsersInputEnvelope
    set?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    disconnect?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    delete?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    connect?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    update?: user_sessionsUpdateWithWhereUniqueWithoutUsersInput | user_sessionsUpdateWithWhereUniqueWithoutUsersInput[]
    updateMany?: user_sessionsUpdateManyWithWhereWithoutUsersInput | user_sessionsUpdateManyWithWhereWithoutUsersInput[]
    deleteMany?: user_sessionsScalarWhereInput | user_sessionsScalarWhereInput[]
  }

  export type email_verification_codesUpdateManyWithoutUserNestedInput = {
    create?: XOR<email_verification_codesCreateWithoutUserInput, email_verification_codesUncheckedCreateWithoutUserInput> | email_verification_codesCreateWithoutUserInput[] | email_verification_codesUncheckedCreateWithoutUserInput[]
    connectOrCreate?: email_verification_codesCreateOrConnectWithoutUserInput | email_verification_codesCreateOrConnectWithoutUserInput[]
    upsert?: email_verification_codesUpsertWithWhereUniqueWithoutUserInput | email_verification_codesUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: email_verification_codesCreateManyUserInputEnvelope
    set?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    disconnect?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    delete?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    connect?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    update?: email_verification_codesUpdateWithWhereUniqueWithoutUserInput | email_verification_codesUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: email_verification_codesUpdateManyWithWhereWithoutUserInput | email_verification_codesUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: email_verification_codesScalarWhereInput | email_verification_codesScalarWhereInput[]
  }

  export type friendshipsUpdateManyWithoutRequesterNestedInput = {
    create?: XOR<friendshipsCreateWithoutRequesterInput, friendshipsUncheckedCreateWithoutRequesterInput> | friendshipsCreateWithoutRequesterInput[] | friendshipsUncheckedCreateWithoutRequesterInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutRequesterInput | friendshipsCreateOrConnectWithoutRequesterInput[]
    upsert?: friendshipsUpsertWithWhereUniqueWithoutRequesterInput | friendshipsUpsertWithWhereUniqueWithoutRequesterInput[]
    createMany?: friendshipsCreateManyRequesterInputEnvelope
    set?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    disconnect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    delete?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    update?: friendshipsUpdateWithWhereUniqueWithoutRequesterInput | friendshipsUpdateWithWhereUniqueWithoutRequesterInput[]
    updateMany?: friendshipsUpdateManyWithWhereWithoutRequesterInput | friendshipsUpdateManyWithWhereWithoutRequesterInput[]
    deleteMany?: friendshipsScalarWhereInput | friendshipsScalarWhereInput[]
  }

  export type friendshipsUpdateManyWithoutAddresseeNestedInput = {
    create?: XOR<friendshipsCreateWithoutAddresseeInput, friendshipsUncheckedCreateWithoutAddresseeInput> | friendshipsCreateWithoutAddresseeInput[] | friendshipsUncheckedCreateWithoutAddresseeInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutAddresseeInput | friendshipsCreateOrConnectWithoutAddresseeInput[]
    upsert?: friendshipsUpsertWithWhereUniqueWithoutAddresseeInput | friendshipsUpsertWithWhereUniqueWithoutAddresseeInput[]
    createMany?: friendshipsCreateManyAddresseeInputEnvelope
    set?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    disconnect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    delete?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    update?: friendshipsUpdateWithWhereUniqueWithoutAddresseeInput | friendshipsUpdateWithWhereUniqueWithoutAddresseeInput[]
    updateMany?: friendshipsUpdateManyWithWhereWithoutAddresseeInput | friendshipsUpdateManyWithWhereWithoutAddresseeInput[]
    deleteMany?: friendshipsScalarWhereInput | friendshipsScalarWhereInput[]
  }

  export type user_sessionsUncheckedUpdateManyWithoutUsersNestedInput = {
    create?: XOR<user_sessionsCreateWithoutUsersInput, user_sessionsUncheckedCreateWithoutUsersInput> | user_sessionsCreateWithoutUsersInput[] | user_sessionsUncheckedCreateWithoutUsersInput[]
    connectOrCreate?: user_sessionsCreateOrConnectWithoutUsersInput | user_sessionsCreateOrConnectWithoutUsersInput[]
    upsert?: user_sessionsUpsertWithWhereUniqueWithoutUsersInput | user_sessionsUpsertWithWhereUniqueWithoutUsersInput[]
    createMany?: user_sessionsCreateManyUsersInputEnvelope
    set?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    disconnect?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    delete?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    connect?: user_sessionsWhereUniqueInput | user_sessionsWhereUniqueInput[]
    update?: user_sessionsUpdateWithWhereUniqueWithoutUsersInput | user_sessionsUpdateWithWhereUniqueWithoutUsersInput[]
    updateMany?: user_sessionsUpdateManyWithWhereWithoutUsersInput | user_sessionsUpdateManyWithWhereWithoutUsersInput[]
    deleteMany?: user_sessionsScalarWhereInput | user_sessionsScalarWhereInput[]
  }

  export type email_verification_codesUncheckedUpdateManyWithoutUserNestedInput = {
    create?: XOR<email_verification_codesCreateWithoutUserInput, email_verification_codesUncheckedCreateWithoutUserInput> | email_verification_codesCreateWithoutUserInput[] | email_verification_codesUncheckedCreateWithoutUserInput[]
    connectOrCreate?: email_verification_codesCreateOrConnectWithoutUserInput | email_verification_codesCreateOrConnectWithoutUserInput[]
    upsert?: email_verification_codesUpsertWithWhereUniqueWithoutUserInput | email_verification_codesUpsertWithWhereUniqueWithoutUserInput[]
    createMany?: email_verification_codesCreateManyUserInputEnvelope
    set?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    disconnect?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    delete?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    connect?: email_verification_codesWhereUniqueInput | email_verification_codesWhereUniqueInput[]
    update?: email_verification_codesUpdateWithWhereUniqueWithoutUserInput | email_verification_codesUpdateWithWhereUniqueWithoutUserInput[]
    updateMany?: email_verification_codesUpdateManyWithWhereWithoutUserInput | email_verification_codesUpdateManyWithWhereWithoutUserInput[]
    deleteMany?: email_verification_codesScalarWhereInput | email_verification_codesScalarWhereInput[]
  }

  export type friendshipsUncheckedUpdateManyWithoutRequesterNestedInput = {
    create?: XOR<friendshipsCreateWithoutRequesterInput, friendshipsUncheckedCreateWithoutRequesterInput> | friendshipsCreateWithoutRequesterInput[] | friendshipsUncheckedCreateWithoutRequesterInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutRequesterInput | friendshipsCreateOrConnectWithoutRequesterInput[]
    upsert?: friendshipsUpsertWithWhereUniqueWithoutRequesterInput | friendshipsUpsertWithWhereUniqueWithoutRequesterInput[]
    createMany?: friendshipsCreateManyRequesterInputEnvelope
    set?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    disconnect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    delete?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    update?: friendshipsUpdateWithWhereUniqueWithoutRequesterInput | friendshipsUpdateWithWhereUniqueWithoutRequesterInput[]
    updateMany?: friendshipsUpdateManyWithWhereWithoutRequesterInput | friendshipsUpdateManyWithWhereWithoutRequesterInput[]
    deleteMany?: friendshipsScalarWhereInput | friendshipsScalarWhereInput[]
  }

  export type friendshipsUncheckedUpdateManyWithoutAddresseeNestedInput = {
    create?: XOR<friendshipsCreateWithoutAddresseeInput, friendshipsUncheckedCreateWithoutAddresseeInput> | friendshipsCreateWithoutAddresseeInput[] | friendshipsUncheckedCreateWithoutAddresseeInput[]
    connectOrCreate?: friendshipsCreateOrConnectWithoutAddresseeInput | friendshipsCreateOrConnectWithoutAddresseeInput[]
    upsert?: friendshipsUpsertWithWhereUniqueWithoutAddresseeInput | friendshipsUpsertWithWhereUniqueWithoutAddresseeInput[]
    createMany?: friendshipsCreateManyAddresseeInputEnvelope
    set?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    disconnect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    delete?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    connect?: friendshipsWhereUniqueInput | friendshipsWhereUniqueInput[]
    update?: friendshipsUpdateWithWhereUniqueWithoutAddresseeInput | friendshipsUpdateWithWhereUniqueWithoutAddresseeInput[]
    updateMany?: friendshipsUpdateManyWithWhereWithoutAddresseeInput | friendshipsUpdateManyWithWhereWithoutAddresseeInput[]
    deleteMany?: friendshipsScalarWhereInput | friendshipsScalarWhereInput[]
  }

  export type usersCreateNestedOneWithoutSent_friend_requestsInput = {
    create?: XOR<usersCreateWithoutSent_friend_requestsInput, usersUncheckedCreateWithoutSent_friend_requestsInput>
    connectOrCreate?: usersCreateOrConnectWithoutSent_friend_requestsInput
    connect?: usersWhereUniqueInput
  }

  export type usersCreateNestedOneWithoutReceived_friend_requestsInput = {
    create?: XOR<usersCreateWithoutReceived_friend_requestsInput, usersUncheckedCreateWithoutReceived_friend_requestsInput>
    connectOrCreate?: usersCreateOrConnectWithoutReceived_friend_requestsInput
    connect?: usersWhereUniqueInput
  }

  export type Enumfriendship_statusFieldUpdateOperationsInput = {
    set?: $Enums.friendship_status
  }

  export type usersUpdateOneRequiredWithoutSent_friend_requestsNestedInput = {
    create?: XOR<usersCreateWithoutSent_friend_requestsInput, usersUncheckedCreateWithoutSent_friend_requestsInput>
    connectOrCreate?: usersCreateOrConnectWithoutSent_friend_requestsInput
    upsert?: usersUpsertWithoutSent_friend_requestsInput
    connect?: usersWhereUniqueInput
    update?: XOR<XOR<usersUpdateToOneWithWhereWithoutSent_friend_requestsInput, usersUpdateWithoutSent_friend_requestsInput>, usersUncheckedUpdateWithoutSent_friend_requestsInput>
  }

  export type usersUpdateOneRequiredWithoutReceived_friend_requestsNestedInput = {
    create?: XOR<usersCreateWithoutReceived_friend_requestsInput, usersUncheckedCreateWithoutReceived_friend_requestsInput>
    connectOrCreate?: usersCreateOrConnectWithoutReceived_friend_requestsInput
    upsert?: usersUpsertWithoutReceived_friend_requestsInput
    connect?: usersWhereUniqueInput
    update?: XOR<XOR<usersUpdateToOneWithWhereWithoutReceived_friend_requestsInput, usersUpdateWithoutReceived_friend_requestsInput>, usersUncheckedUpdateWithoutReceived_friend_requestsInput>
  }

  export type NestedIntFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntFilter<$PrismaModel> | number
  }

  export type NestedIntNullableFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableFilter<$PrismaModel> | number | null
  }

  export type NestedStringFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringFilter<$PrismaModel> | string
  }

  export type NestedDateTimeFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeFilter<$PrismaModel> | Date | string
  }

  export type NestedDateTimeNullableFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableFilter<$PrismaModel> | Date | string | null
  }

  export type NestedIntWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel>
    in?: number[] | ListIntFieldRefInput<$PrismaModel>
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel>
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntWithAggregatesFilter<$PrismaModel> | number
    _count?: NestedIntFilter<$PrismaModel>
    _avg?: NestedFloatFilter<$PrismaModel>
    _sum?: NestedIntFilter<$PrismaModel>
    _min?: NestedIntFilter<$PrismaModel>
    _max?: NestedIntFilter<$PrismaModel>
  }

  export type NestedFloatFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel>
    in?: number[] | ListFloatFieldRefInput<$PrismaModel>
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel>
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatFilter<$PrismaModel> | number
  }

  export type NestedIntNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: number | IntFieldRefInput<$PrismaModel> | null
    in?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListIntFieldRefInput<$PrismaModel> | null
    lt?: number | IntFieldRefInput<$PrismaModel>
    lte?: number | IntFieldRefInput<$PrismaModel>
    gt?: number | IntFieldRefInput<$PrismaModel>
    gte?: number | IntFieldRefInput<$PrismaModel>
    not?: NestedIntNullableWithAggregatesFilter<$PrismaModel> | number | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _avg?: NestedFloatNullableFilter<$PrismaModel>
    _sum?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedIntNullableFilter<$PrismaModel>
    _max?: NestedIntNullableFilter<$PrismaModel>
  }

  export type NestedFloatNullableFilter<$PrismaModel = never> = {
    equals?: number | FloatFieldRefInput<$PrismaModel> | null
    in?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    notIn?: number[] | ListFloatFieldRefInput<$PrismaModel> | null
    lt?: number | FloatFieldRefInput<$PrismaModel>
    lte?: number | FloatFieldRefInput<$PrismaModel>
    gt?: number | FloatFieldRefInput<$PrismaModel>
    gte?: number | FloatFieldRefInput<$PrismaModel>
    not?: NestedFloatNullableFilter<$PrismaModel> | number | null
  }

  export type NestedStringWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel>
    in?: string[] | ListStringFieldRefInput<$PrismaModel>
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel>
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringWithAggregatesFilter<$PrismaModel> | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedStringFilter<$PrismaModel>
    _max?: NestedStringFilter<$PrismaModel>
  }

  export type NestedDateTimeWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel>
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeWithAggregatesFilter<$PrismaModel> | Date | string
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedDateTimeFilter<$PrismaModel>
    _max?: NestedDateTimeFilter<$PrismaModel>
  }

  export type NestedDateTimeNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: Date | string | DateTimeFieldRefInput<$PrismaModel> | null
    in?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    notIn?: Date[] | string[] | ListDateTimeFieldRefInput<$PrismaModel> | null
    lt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    lte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gt?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    gte?: Date | string | DateTimeFieldRefInput<$PrismaModel>
    not?: NestedDateTimeNullableWithAggregatesFilter<$PrismaModel> | Date | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedDateTimeNullableFilter<$PrismaModel>
    _max?: NestedDateTimeNullableFilter<$PrismaModel>
  }

  export type NestedBoolFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolFilter<$PrismaModel> | boolean
  }

  export type NestedBoolWithAggregatesFilter<$PrismaModel = never> = {
    equals?: boolean | BooleanFieldRefInput<$PrismaModel>
    not?: NestedBoolWithAggregatesFilter<$PrismaModel> | boolean
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedBoolFilter<$PrismaModel>
    _max?: NestedBoolFilter<$PrismaModel>
  }

  export type NestedStringNullableFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableFilter<$PrismaModel> | string | null
  }

  export type NestedStringNullableWithAggregatesFilter<$PrismaModel = never> = {
    equals?: string | StringFieldRefInput<$PrismaModel> | null
    in?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    notIn?: string[] | ListStringFieldRefInput<$PrismaModel> | null
    lt?: string | StringFieldRefInput<$PrismaModel>
    lte?: string | StringFieldRefInput<$PrismaModel>
    gt?: string | StringFieldRefInput<$PrismaModel>
    gte?: string | StringFieldRefInput<$PrismaModel>
    contains?: string | StringFieldRefInput<$PrismaModel>
    startsWith?: string | StringFieldRefInput<$PrismaModel>
    endsWith?: string | StringFieldRefInput<$PrismaModel>
    not?: NestedStringNullableWithAggregatesFilter<$PrismaModel> | string | null
    _count?: NestedIntNullableFilter<$PrismaModel>
    _min?: NestedStringNullableFilter<$PrismaModel>
    _max?: NestedStringNullableFilter<$PrismaModel>
  }

  export type NestedEnumfriendship_statusFilter<$PrismaModel = never> = {
    equals?: $Enums.friendship_status | Enumfriendship_statusFieldRefInput<$PrismaModel>
    in?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    notIn?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    not?: NestedEnumfriendship_statusFilter<$PrismaModel> | $Enums.friendship_status
  }

  export type NestedEnumfriendship_statusWithAggregatesFilter<$PrismaModel = never> = {
    equals?: $Enums.friendship_status | Enumfriendship_statusFieldRefInput<$PrismaModel>
    in?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    notIn?: $Enums.friendship_status[] | ListEnumfriendship_statusFieldRefInput<$PrismaModel>
    not?: NestedEnumfriendship_statusWithAggregatesFilter<$PrismaModel> | $Enums.friendship_status
    _count?: NestedIntFilter<$PrismaModel>
    _min?: NestedEnumfriendship_statusFilter<$PrismaModel>
    _max?: NestedEnumfriendship_statusFilter<$PrismaModel>
  }

  export type usersCreateWithoutUser_sessionsInput = {
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    email_verification_codes?: email_verification_codesCreateNestedManyWithoutUserInput
    sent_friend_requests?: friendshipsCreateNestedManyWithoutRequesterInput
    received_friend_requests?: friendshipsCreateNestedManyWithoutAddresseeInput
  }

  export type usersUncheckedCreateWithoutUser_sessionsInput = {
    id?: number
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    email_verification_codes?: email_verification_codesUncheckedCreateNestedManyWithoutUserInput
    sent_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutRequesterInput
    received_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutAddresseeInput
  }

  export type usersCreateOrConnectWithoutUser_sessionsInput = {
    where: usersWhereUniqueInput
    create: XOR<usersCreateWithoutUser_sessionsInput, usersUncheckedCreateWithoutUser_sessionsInput>
  }

  export type usersUpsertWithoutUser_sessionsInput = {
    update: XOR<usersUpdateWithoutUser_sessionsInput, usersUncheckedUpdateWithoutUser_sessionsInput>
    create: XOR<usersCreateWithoutUser_sessionsInput, usersUncheckedCreateWithoutUser_sessionsInput>
    where?: usersWhereInput
  }

  export type usersUpdateToOneWithWhereWithoutUser_sessionsInput = {
    where?: usersWhereInput
    data: XOR<usersUpdateWithoutUser_sessionsInput, usersUncheckedUpdateWithoutUser_sessionsInput>
  }

  export type usersUpdateWithoutUser_sessionsInput = {
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email_verification_codes?: email_verification_codesUpdateManyWithoutUserNestedInput
    sent_friend_requests?: friendshipsUpdateManyWithoutRequesterNestedInput
    received_friend_requests?: friendshipsUpdateManyWithoutAddresseeNestedInput
  }

  export type usersUncheckedUpdateWithoutUser_sessionsInput = {
    id?: IntFieldUpdateOperationsInput | number
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    email_verification_codes?: email_verification_codesUncheckedUpdateManyWithoutUserNestedInput
    sent_friend_requests?: friendshipsUncheckedUpdateManyWithoutRequesterNestedInput
    received_friend_requests?: friendshipsUncheckedUpdateManyWithoutAddresseeNestedInput
  }

  export type usersCreateWithoutEmail_verification_codesInput = {
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsCreateNestedManyWithoutUsersInput
    sent_friend_requests?: friendshipsCreateNestedManyWithoutRequesterInput
    received_friend_requests?: friendshipsCreateNestedManyWithoutAddresseeInput
  }

  export type usersUncheckedCreateWithoutEmail_verification_codesInput = {
    id?: number
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsUncheckedCreateNestedManyWithoutUsersInput
    sent_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutRequesterInput
    received_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutAddresseeInput
  }

  export type usersCreateOrConnectWithoutEmail_verification_codesInput = {
    where: usersWhereUniqueInput
    create: XOR<usersCreateWithoutEmail_verification_codesInput, usersUncheckedCreateWithoutEmail_verification_codesInput>
  }

  export type usersUpsertWithoutEmail_verification_codesInput = {
    update: XOR<usersUpdateWithoutEmail_verification_codesInput, usersUncheckedUpdateWithoutEmail_verification_codesInput>
    create: XOR<usersCreateWithoutEmail_verification_codesInput, usersUncheckedCreateWithoutEmail_verification_codesInput>
    where?: usersWhereInput
  }

  export type usersUpdateToOneWithWhereWithoutEmail_verification_codesInput = {
    where?: usersWhereInput
    data: XOR<usersUpdateWithoutEmail_verification_codesInput, usersUncheckedUpdateWithoutEmail_verification_codesInput>
  }

  export type usersUpdateWithoutEmail_verification_codesInput = {
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUpdateManyWithoutUsersNestedInput
    sent_friend_requests?: friendshipsUpdateManyWithoutRequesterNestedInput
    received_friend_requests?: friendshipsUpdateManyWithoutAddresseeNestedInput
  }

  export type usersUncheckedUpdateWithoutEmail_verification_codesInput = {
    id?: IntFieldUpdateOperationsInput | number
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUncheckedUpdateManyWithoutUsersNestedInput
    sent_friend_requests?: friendshipsUncheckedUpdateManyWithoutRequesterNestedInput
    received_friend_requests?: friendshipsUncheckedUpdateManyWithoutAddresseeNestedInput
  }

  export type user_sessionsCreateWithoutUsersInput = {
    session_token: string
    expires_at: Date | string
    created_at?: Date | string | null
  }

  export type user_sessionsUncheckedCreateWithoutUsersInput = {
    id?: number
    session_token: string
    expires_at: Date | string
    created_at?: Date | string | null
  }

  export type user_sessionsCreateOrConnectWithoutUsersInput = {
    where: user_sessionsWhereUniqueInput
    create: XOR<user_sessionsCreateWithoutUsersInput, user_sessionsUncheckedCreateWithoutUsersInput>
  }

  export type user_sessionsCreateManyUsersInputEnvelope = {
    data: user_sessionsCreateManyUsersInput | user_sessionsCreateManyUsersInput[]
    skipDuplicates?: boolean
  }

  export type email_verification_codesCreateWithoutUserInput = {
    code_hash: string
    expires_at: Date | string
    created_at?: Date | string
    used?: boolean
    attempts?: number
  }

  export type email_verification_codesUncheckedCreateWithoutUserInput = {
    id?: number
    code_hash: string
    expires_at: Date | string
    created_at?: Date | string
    used?: boolean
    attempts?: number
  }

  export type email_verification_codesCreateOrConnectWithoutUserInput = {
    where: email_verification_codesWhereUniqueInput
    create: XOR<email_verification_codesCreateWithoutUserInput, email_verification_codesUncheckedCreateWithoutUserInput>
  }

  export type email_verification_codesCreateManyUserInputEnvelope = {
    data: email_verification_codesCreateManyUserInput | email_verification_codesCreateManyUserInput[]
    skipDuplicates?: boolean
  }

  export type friendshipsCreateWithoutRequesterInput = {
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
    addressee: usersCreateNestedOneWithoutReceived_friend_requestsInput
  }

  export type friendshipsUncheckedCreateWithoutRequesterInput = {
    id?: number
    addressee_id: number
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type friendshipsCreateOrConnectWithoutRequesterInput = {
    where: friendshipsWhereUniqueInput
    create: XOR<friendshipsCreateWithoutRequesterInput, friendshipsUncheckedCreateWithoutRequesterInput>
  }

  export type friendshipsCreateManyRequesterInputEnvelope = {
    data: friendshipsCreateManyRequesterInput | friendshipsCreateManyRequesterInput[]
    skipDuplicates?: boolean
  }

  export type friendshipsCreateWithoutAddresseeInput = {
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
    requester: usersCreateNestedOneWithoutSent_friend_requestsInput
  }

  export type friendshipsUncheckedCreateWithoutAddresseeInput = {
    id?: number
    requester_id: number
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type friendshipsCreateOrConnectWithoutAddresseeInput = {
    where: friendshipsWhereUniqueInput
    create: XOR<friendshipsCreateWithoutAddresseeInput, friendshipsUncheckedCreateWithoutAddresseeInput>
  }

  export type friendshipsCreateManyAddresseeInputEnvelope = {
    data: friendshipsCreateManyAddresseeInput | friendshipsCreateManyAddresseeInput[]
    skipDuplicates?: boolean
  }

  export type user_sessionsUpsertWithWhereUniqueWithoutUsersInput = {
    where: user_sessionsWhereUniqueInput
    update: XOR<user_sessionsUpdateWithoutUsersInput, user_sessionsUncheckedUpdateWithoutUsersInput>
    create: XOR<user_sessionsCreateWithoutUsersInput, user_sessionsUncheckedCreateWithoutUsersInput>
  }

  export type user_sessionsUpdateWithWhereUniqueWithoutUsersInput = {
    where: user_sessionsWhereUniqueInput
    data: XOR<user_sessionsUpdateWithoutUsersInput, user_sessionsUncheckedUpdateWithoutUsersInput>
  }

  export type user_sessionsUpdateManyWithWhereWithoutUsersInput = {
    where: user_sessionsScalarWhereInput
    data: XOR<user_sessionsUpdateManyMutationInput, user_sessionsUncheckedUpdateManyWithoutUsersInput>
  }

  export type user_sessionsScalarWhereInput = {
    AND?: user_sessionsScalarWhereInput | user_sessionsScalarWhereInput[]
    OR?: user_sessionsScalarWhereInput[]
    NOT?: user_sessionsScalarWhereInput | user_sessionsScalarWhereInput[]
    id?: IntFilter<"user_sessions"> | number
    user_id?: IntNullableFilter<"user_sessions"> | number | null
    session_token?: StringFilter<"user_sessions"> | string
    expires_at?: DateTimeFilter<"user_sessions"> | Date | string
    created_at?: DateTimeNullableFilter<"user_sessions"> | Date | string | null
  }

  export type email_verification_codesUpsertWithWhereUniqueWithoutUserInput = {
    where: email_verification_codesWhereUniqueInput
    update: XOR<email_verification_codesUpdateWithoutUserInput, email_verification_codesUncheckedUpdateWithoutUserInput>
    create: XOR<email_verification_codesCreateWithoutUserInput, email_verification_codesUncheckedCreateWithoutUserInput>
  }

  export type email_verification_codesUpdateWithWhereUniqueWithoutUserInput = {
    where: email_verification_codesWhereUniqueInput
    data: XOR<email_verification_codesUpdateWithoutUserInput, email_verification_codesUncheckedUpdateWithoutUserInput>
  }

  export type email_verification_codesUpdateManyWithWhereWithoutUserInput = {
    where: email_verification_codesScalarWhereInput
    data: XOR<email_verification_codesUpdateManyMutationInput, email_verification_codesUncheckedUpdateManyWithoutUserInput>
  }

  export type email_verification_codesScalarWhereInput = {
    AND?: email_verification_codesScalarWhereInput | email_verification_codesScalarWhereInput[]
    OR?: email_verification_codesScalarWhereInput[]
    NOT?: email_verification_codesScalarWhereInput | email_verification_codesScalarWhereInput[]
    id?: IntFilter<"email_verification_codes"> | number
    user_id?: IntFilter<"email_verification_codes"> | number
    code_hash?: StringFilter<"email_verification_codes"> | string
    expires_at?: DateTimeFilter<"email_verification_codes"> | Date | string
    created_at?: DateTimeFilter<"email_verification_codes"> | Date | string
    used?: BoolFilter<"email_verification_codes"> | boolean
    attempts?: IntFilter<"email_verification_codes"> | number
  }

  export type friendshipsUpsertWithWhereUniqueWithoutRequesterInput = {
    where: friendshipsWhereUniqueInput
    update: XOR<friendshipsUpdateWithoutRequesterInput, friendshipsUncheckedUpdateWithoutRequesterInput>
    create: XOR<friendshipsCreateWithoutRequesterInput, friendshipsUncheckedCreateWithoutRequesterInput>
  }

  export type friendshipsUpdateWithWhereUniqueWithoutRequesterInput = {
    where: friendshipsWhereUniqueInput
    data: XOR<friendshipsUpdateWithoutRequesterInput, friendshipsUncheckedUpdateWithoutRequesterInput>
  }

  export type friendshipsUpdateManyWithWhereWithoutRequesterInput = {
    where: friendshipsScalarWhereInput
    data: XOR<friendshipsUpdateManyMutationInput, friendshipsUncheckedUpdateManyWithoutRequesterInput>
  }

  export type friendshipsScalarWhereInput = {
    AND?: friendshipsScalarWhereInput | friendshipsScalarWhereInput[]
    OR?: friendshipsScalarWhereInput[]
    NOT?: friendshipsScalarWhereInput | friendshipsScalarWhereInput[]
    id?: IntFilter<"friendships"> | number
    requester_id?: IntFilter<"friendships"> | number
    addressee_id?: IntFilter<"friendships"> | number
    status?: Enumfriendship_statusFilter<"friendships"> | $Enums.friendship_status
    created_at?: DateTimeFilter<"friendships"> | Date | string
    updated_at?: DateTimeFilter<"friendships"> | Date | string
  }

  export type friendshipsUpsertWithWhereUniqueWithoutAddresseeInput = {
    where: friendshipsWhereUniqueInput
    update: XOR<friendshipsUpdateWithoutAddresseeInput, friendshipsUncheckedUpdateWithoutAddresseeInput>
    create: XOR<friendshipsCreateWithoutAddresseeInput, friendshipsUncheckedCreateWithoutAddresseeInput>
  }

  export type friendshipsUpdateWithWhereUniqueWithoutAddresseeInput = {
    where: friendshipsWhereUniqueInput
    data: XOR<friendshipsUpdateWithoutAddresseeInput, friendshipsUncheckedUpdateWithoutAddresseeInput>
  }

  export type friendshipsUpdateManyWithWhereWithoutAddresseeInput = {
    where: friendshipsScalarWhereInput
    data: XOR<friendshipsUpdateManyMutationInput, friendshipsUncheckedUpdateManyWithoutAddresseeInput>
  }

  export type usersCreateWithoutSent_friend_requestsInput = {
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsCreateNestedManyWithoutUsersInput
    email_verification_codes?: email_verification_codesCreateNestedManyWithoutUserInput
    received_friend_requests?: friendshipsCreateNestedManyWithoutAddresseeInput
  }

  export type usersUncheckedCreateWithoutSent_friend_requestsInput = {
    id?: number
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsUncheckedCreateNestedManyWithoutUsersInput
    email_verification_codes?: email_verification_codesUncheckedCreateNestedManyWithoutUserInput
    received_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutAddresseeInput
  }

  export type usersCreateOrConnectWithoutSent_friend_requestsInput = {
    where: usersWhereUniqueInput
    create: XOR<usersCreateWithoutSent_friend_requestsInput, usersUncheckedCreateWithoutSent_friend_requestsInput>
  }

  export type usersCreateWithoutReceived_friend_requestsInput = {
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsCreateNestedManyWithoutUsersInput
    email_verification_codes?: email_verification_codesCreateNestedManyWithoutUserInput
    sent_friend_requests?: friendshipsCreateNestedManyWithoutRequesterInput
  }

  export type usersUncheckedCreateWithoutReceived_friend_requestsInput = {
    id?: number
    username: string
    email?: string | null
    password_hash?: string | null
    phone?: string | null
    bio?: string | null
    next_surf?: string | null
    avatar_url?: string | null
    github_id?: string | null
    role?: string
    email_verified?: boolean
    created_at?: Date | string
    status?: string
    deleted_at?: Date | string | null
    user_sessions?: user_sessionsUncheckedCreateNestedManyWithoutUsersInput
    email_verification_codes?: email_verification_codesUncheckedCreateNestedManyWithoutUserInput
    sent_friend_requests?: friendshipsUncheckedCreateNestedManyWithoutRequesterInput
  }

  export type usersCreateOrConnectWithoutReceived_friend_requestsInput = {
    where: usersWhereUniqueInput
    create: XOR<usersCreateWithoutReceived_friend_requestsInput, usersUncheckedCreateWithoutReceived_friend_requestsInput>
  }

  export type usersUpsertWithoutSent_friend_requestsInput = {
    update: XOR<usersUpdateWithoutSent_friend_requestsInput, usersUncheckedUpdateWithoutSent_friend_requestsInput>
    create: XOR<usersCreateWithoutSent_friend_requestsInput, usersUncheckedCreateWithoutSent_friend_requestsInput>
    where?: usersWhereInput
  }

  export type usersUpdateToOneWithWhereWithoutSent_friend_requestsInput = {
    where?: usersWhereInput
    data: XOR<usersUpdateWithoutSent_friend_requestsInput, usersUncheckedUpdateWithoutSent_friend_requestsInput>
  }

  export type usersUpdateWithoutSent_friend_requestsInput = {
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUpdateManyWithoutUsersNestedInput
    email_verification_codes?: email_verification_codesUpdateManyWithoutUserNestedInput
    received_friend_requests?: friendshipsUpdateManyWithoutAddresseeNestedInput
  }

  export type usersUncheckedUpdateWithoutSent_friend_requestsInput = {
    id?: IntFieldUpdateOperationsInput | number
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUncheckedUpdateManyWithoutUsersNestedInput
    email_verification_codes?: email_verification_codesUncheckedUpdateManyWithoutUserNestedInput
    received_friend_requests?: friendshipsUncheckedUpdateManyWithoutAddresseeNestedInput
  }

  export type usersUpsertWithoutReceived_friend_requestsInput = {
    update: XOR<usersUpdateWithoutReceived_friend_requestsInput, usersUncheckedUpdateWithoutReceived_friend_requestsInput>
    create: XOR<usersCreateWithoutReceived_friend_requestsInput, usersUncheckedCreateWithoutReceived_friend_requestsInput>
    where?: usersWhereInput
  }

  export type usersUpdateToOneWithWhereWithoutReceived_friend_requestsInput = {
    where?: usersWhereInput
    data: XOR<usersUpdateWithoutReceived_friend_requestsInput, usersUncheckedUpdateWithoutReceived_friend_requestsInput>
  }

  export type usersUpdateWithoutReceived_friend_requestsInput = {
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUpdateManyWithoutUsersNestedInput
    email_verification_codes?: email_verification_codesUpdateManyWithoutUserNestedInput
    sent_friend_requests?: friendshipsUpdateManyWithoutRequesterNestedInput
  }

  export type usersUncheckedUpdateWithoutReceived_friend_requestsInput = {
    id?: IntFieldUpdateOperationsInput | number
    username?: StringFieldUpdateOperationsInput | string
    email?: NullableStringFieldUpdateOperationsInput | string | null
    password_hash?: NullableStringFieldUpdateOperationsInput | string | null
    phone?: NullableStringFieldUpdateOperationsInput | string | null
    bio?: NullableStringFieldUpdateOperationsInput | string | null
    next_surf?: NullableStringFieldUpdateOperationsInput | string | null
    avatar_url?: NullableStringFieldUpdateOperationsInput | string | null
    github_id?: NullableStringFieldUpdateOperationsInput | string | null
    role?: StringFieldUpdateOperationsInput | string
    email_verified?: BoolFieldUpdateOperationsInput | boolean
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    status?: StringFieldUpdateOperationsInput | string
    deleted_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
    user_sessions?: user_sessionsUncheckedUpdateManyWithoutUsersNestedInput
    email_verification_codes?: email_verification_codesUncheckedUpdateManyWithoutUserNestedInput
    sent_friend_requests?: friendshipsUncheckedUpdateManyWithoutRequesterNestedInput
  }

  export type user_sessionsCreateManyUsersInput = {
    id?: number
    session_token: string
    expires_at: Date | string
    created_at?: Date | string | null
  }

  export type email_verification_codesCreateManyUserInput = {
    id?: number
    code_hash: string
    expires_at: Date | string
    created_at?: Date | string
    used?: boolean
    attempts?: number
  }

  export type friendshipsCreateManyRequesterInput = {
    id?: number
    addressee_id: number
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type friendshipsCreateManyAddresseeInput = {
    id?: number
    requester_id: number
    status?: $Enums.friendship_status
    created_at?: Date | string
    updated_at?: Date | string
  }

  export type user_sessionsUpdateWithoutUsersInput = {
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type user_sessionsUncheckedUpdateWithoutUsersInput = {
    id?: IntFieldUpdateOperationsInput | number
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type user_sessionsUncheckedUpdateManyWithoutUsersInput = {
    id?: IntFieldUpdateOperationsInput | number
    session_token?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: NullableDateTimeFieldUpdateOperationsInput | Date | string | null
  }

  export type email_verification_codesUpdateWithoutUserInput = {
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
  }

  export type email_verification_codesUncheckedUpdateWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
  }

  export type email_verification_codesUncheckedUpdateManyWithoutUserInput = {
    id?: IntFieldUpdateOperationsInput | number
    code_hash?: StringFieldUpdateOperationsInput | string
    expires_at?: DateTimeFieldUpdateOperationsInput | Date | string
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    used?: BoolFieldUpdateOperationsInput | boolean
    attempts?: IntFieldUpdateOperationsInput | number
  }

  export type friendshipsUpdateWithoutRequesterInput = {
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    addressee?: usersUpdateOneRequiredWithoutReceived_friend_requestsNestedInput
  }

  export type friendshipsUncheckedUpdateWithoutRequesterInput = {
    id?: IntFieldUpdateOperationsInput | number
    addressee_id?: IntFieldUpdateOperationsInput | number
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type friendshipsUncheckedUpdateManyWithoutRequesterInput = {
    id?: IntFieldUpdateOperationsInput | number
    addressee_id?: IntFieldUpdateOperationsInput | number
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type friendshipsUpdateWithoutAddresseeInput = {
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
    requester?: usersUpdateOneRequiredWithoutSent_friend_requestsNestedInput
  }

  export type friendshipsUncheckedUpdateWithoutAddresseeInput = {
    id?: IntFieldUpdateOperationsInput | number
    requester_id?: IntFieldUpdateOperationsInput | number
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }

  export type friendshipsUncheckedUpdateManyWithoutAddresseeInput = {
    id?: IntFieldUpdateOperationsInput | number
    requester_id?: IntFieldUpdateOperationsInput | number
    status?: Enumfriendship_statusFieldUpdateOperationsInput | $Enums.friendship_status
    created_at?: DateTimeFieldUpdateOperationsInput | Date | string
    updated_at?: DateTimeFieldUpdateOperationsInput | Date | string
  }



  /**
   * Batch Payload for updateMany & deleteMany & createMany
   */

  export type BatchPayload = {
    count: number
  }

  /**
   * DMMF
   */
  export const dmmf: runtime.BaseDMMF
}