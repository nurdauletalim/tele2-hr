import {buildConfig, type Access, type CollectionConfig, type Field, type CollectionAfterChangeHook} from 'payload'
import {postgresAdapter} from '@payloadcms/db-postgres'
import {s3Storage} from '@payloadcms/storage-s3'
import {ru} from '@payloadcms/translations/languages/ru'
import {en} from '@payloadcms/translations/languages/en'
import sharp from 'sharp'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const env = process.env
const allowed = (user: any, r: string) => Boolean(user?.roles?.includes('super-admin') || user?.roles?.includes(r))
const admin: Access = ({req}) => allowed(req.user, 'super-admin')
const edit: Access = ({req}) => allowed(req.user, 'editor')
const editorial = {create: edit, update: edit, delete: edit, read: edit, readVersions: edit}
const field = (name: string, label: string, long = false, required = true): Field => long ? {
    name,
    label,
    type: 'textarea',
    required
} : {name, label, type: 'text', required}
const seo: Field[] = ['', 'Kk', 'En'].flatMap(s => [
    field('seoTitle' + s, 'SEO · заголовок · ' + (s || 'RU').toUpperCase(), false, false),
    field('seo' + s, 'SEO · описание · ' + (s || 'RU').toUpperCase(), true, false)])
const log: CollectionAfterChangeHook = async ({req, operation, collection, doc}) => {
    await req.payload.create({
        collection: 'audit',
        overrideAccess: true,
        req,
        data: {actor: String(req.user?.id ?? 'init'), event: operation, subject: collection.slug + ' #' + doc.id}
    })
}
const hooks: CollectionConfig['hooks'] = {
    afterChange: [log], afterDelete: [async ({req, collection, id}) => {
        await req.payload.create({
            collection: 'audit',
            overrideAccess: true,
            req,
            data: {actor: String(req.user?.id ?? 'init'), event: 'delete', subject: collection.slug + ' #' + id}
        })
    }]
}
const users: CollectionConfig = {
    slug: 'users', labels: {singular: 'Сотрудник', plural: 'Сотрудники'},
    auth: {
        tokenExpiration: 3600,
        maxLoginAttempts: 5,
        lockTime: 600000,
        cookies: {sameSite: 'Lax', secure: env.SECURE_COOKIES === 'true'}
    },
    admin: {useAsTitle: 'email', defaultColumns: ['email', 'roles', 'updatedAt']},
    access: {
        admin: ({req}) => !!req.user?.roles?.length, create: admin, update: admin, delete: admin,
        read: ({req}) => allowed(req.user, 'super-admin') ? true : req.user ? {id: {equals: req.user.id}} : false
    },
    fields: [{
        name: 'roles', type: 'select', label: 'Права доступа', hasMany: true, required: true,
        options: [{label: 'Super Admin', value: 'super-admin'}, {
            label: 'Editor · контент',
            value: 'editor'
        }, {label: 'Recruiter · отклики', value: 'recruiter'}],
        admin: {description: 'Можно назначить несколько ролей. Super Admin открывает все разделы.'}
    }],
    hooks: {
        ...hooks, beforeChange: [({data, originalDoc, req}) => {
            if (req.user && originalDoc?.id === req.user.id && data.roles && !data.roles.includes('super-admin') && allowed(req.user, 'super-admin')) throw Error('Собственную роль Super Admin снимать нельзя')
            return data
        }], beforeDelete: [({id, req}) => {
            if (req.user?.id === id) throw Error('Нельзя удалить себя')
        }]
    }
}
const authors: CollectionConfig = {
    slug: 'authors', labels: {singular: 'Автор', plural: 'Авторы'},
    hooks: {
        ...hooks, beforeDelete: [async ({req, id}) => {
            for (const draft of [false, true]) {
                const linked = await req.payload.find({
                    collection: 'posts',
                    req,
                    where: {author: {equals: id}},
                    limit: 1,
                    depth: 0,
                    draft,
                    overrideAccess: true
                })
                if (linked.docs.length) throw Error('Сначала переназначь статьи и черновики.')
            }
        }]
    }, access: editorial, admin: {useAsTitle: 'name'},
    fields: [field('name', 'Имя'), field('position', 'Должность'), field('bio', 'Об авторе', true, false),
        {
            name: 'photo',
            type: 'upload',
            relationTo: 'media',
            label: 'Фотография',
            filterOptions: {mimeType: {like: 'image/'}}
        }]
}
const posts: CollectionConfig = {
    slug: 'posts', labels: {singular: 'Статья', plural: 'Блог'}, access: editorial, hooks, versions: {drafts: true},
    admin: {
        useAsTitle: 'title',
        preview: doc => doc?.id ? '/preview?post=' + Number(doc.id) + '#post/' + doc.slug : null
    },
    fields: [{
        name: 'hiddenFromSite',
        type: 'checkbox',
        label: 'Скрыть с сайта',
        defaultValue: false
    }, field('title', 'Заголовок'), {
        name: 'slug',
        type: 'text',
        required: true,
        unique: true,
        validate: (s) => typeof s === 'string' && /^[a-z0-9-]+$/.test(s) || 'Используй латинские буквы, дефисы и цифры'
    },
        {name: 'author', label: 'Автор', type: 'relationship', relationTo: 'authors', required: true},
        field('category', 'Категория'), field('tags', 'Теги', false, false), field('intro', 'Анонс', true), field('body', 'Текст · подзаголовки с ##', true),
        {
            name: 'date',
            label: 'Дата публикации',
            type: 'date',
            required: true,
            defaultValue: () => new Date().toISOString()
        },
        {
            name: 'cover',
            label: 'Обложка',
            type: 'upload',
            relationTo: 'media',
            filterOptions: {mimeType: {like: 'image/'}}
        },
        {
            name: 'document',
            label: 'Документ',
            type: 'upload',
            relationTo: 'media',
            filterOptions: {mimeType: {equals: 'application/pdf'}}
        }, ...seo]
}
export default buildConfig({
    secret: env.PAYLOAD_SECRET!, sharp, typescript: {autoGenerate: false},
    db: postgresAdapter({pool: {connectionString: env.DATABASE_URL}, push: env.LOCAL_BOOTSTRAP === 'yes'}),
    admin: {user: 'users', importMap: {baseDir: dir}, components: {beforeNavLinks: ['/components/DeskLink#DeskLink']}},
    i18n: {supportedLanguages: {ru, en}, fallbackLanguage: 'ru'},
    upload: {limits: {fileSize: 5000000}, abortOnLimit: true},
    collections: [users, posts, authors,
        {
            slug: 'job-seo',
            labels: {singular: 'SEO вакансии', plural: 'SEO вакансий'},
            admin: {useAsTitle: 'job'},
            hooks,
            access: {...editorial, read: ({req}) => allowed(req.user, 'editor') || allowed(req.user, 'recruiter')},
            fields: [{
                name: 'job',
                label: 'ID вакансии Sobes',
                type: 'text',
                required: true,
                unique: true,
                validate: v => /^[1-9][0-9]*$/.test(String(v)) || 'Укажи числовой ID'
            }, ...seo]
        },
        {
            slug: 'owners', labels: {singular: 'Ответственный', plural: 'Ответственные'}, admin: {hidden: true}, hooks,
            access: {read: ({req}) => allowed(req.user, 'recruiter'), create: admin, update: admin, delete: admin},
            fields: [{name: 'job', type: 'text', required: true, unique: true}, {
                name: 'staff',
                type: 'number',
                required: true,
                min: 1
            }]
        },

        {
            slug: 'media',
            labels: {singular: 'Медиафайл', plural: 'Медиа'},
            access: {...editorial, read: () => true},
            hooks,
            fields: [field('alt', 'Описание', false, false)],
            upload: {mimeTypes: ['image/webp', 'image/jpeg', 'image/png', 'application/pdf'], disableLocalStorage: true}
        },
        {
            slug: 'audit',
            labels: {singular: 'Действие', plural: 'Журнал действий'},
            admin: {defaultColumns: ['createdAt', 'actor', 'event', 'subject']},
            access: {read: admin, create: () => false, update: () => false, delete: () => false},
            fields: [field('actor', 'Пользователь'), field('event', 'Действие'), field('subject', 'Запись')]
        }
    ],
    globals: [{
        slug: 'home',
        label: 'Главная и SEO',
        access: {read: edit, update: edit, readVersions: edit},
        versions: {drafts: true},
        admin: {preview: () => '/preview'},
        hooks: {
            afterChange: [async ({req}) => {
                await req.payload.create({
                    collection: 'audit',
                    overrideAccess: true,
                    req,
                    data: {actor: String(req.user?.id ?? 'init'), event: 'update', subject: 'home'}
                })
            }]
        },
        fields: [field('title', 'Заголовок'), field('subtitle', 'Подзаголовок', true), field('cta', 'Кнопка'), field('evp', 'О компании', true), field('benefits', 'Преимущества · название | описание', true),
            {
                name: 'hero',
                type: 'upload',
                relationTo: 'media',
                label: 'Фото',
                filterOptions: {mimeType: {like: 'image/'}}
            }, ...seo, field('jobsTitle', 'Вакансии · SEO title', false, false), field('jobsSeo', 'Вакансии · SEO description', true, false), field('blogTitle', 'Блог · SEO title', false, false), field('blogSeo', 'Блог · SEO description', true, false)]
    }],
    plugins: [s3Storage({
        collections: {media: true},
        bucket: env.S3_BUCKET!,
        config: {
            region: 'us-east-1',
            endpoint: env.S3_ENDPOINT,
            forcePathStyle: true,
            credentials: {accessKeyId: env.S3_KEY!, secretAccessKey: env.S3_SECRET!}
        }
    })]
})
