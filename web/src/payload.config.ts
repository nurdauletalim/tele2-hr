import {buildConfig, type Access, type CollectionConfig, type Field, type GlobalConfig, type PayloadRequest} from 'payload'
import {postgresAdapter} from '@payloadcms/db-postgres'
import {s3Storage} from '@payloadcms/storage-s3'
import {ru} from '@payloadcms/translations/languages/ru'
import {en} from '@payloadcms/translations/languages/en'
import sharp from 'sharp'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const baseDir = path.dirname(fileURLToPath(import.meta.url))
const env = process.env

const hasRole = (user: any, role: string) =>
    Boolean(user?.roles?.includes('super-admin') || user?.roles?.includes(role))

const superAdminOnly: Access = ({req}) => hasRole(req.user, 'super-admin')
const editorOnly: Access = ({req}) => hasRole(req.user, 'editor')
const editorial = {
    create: editorOnly,
    update: editorOnly,
    delete: editorOnly,
    read: editorOnly,
    readVersions: editorOnly,
}

const text = (name: string, label: string, required = true): Field => ({name, label, type: 'text', required})
const textarea = (name: string, label: string, required = true): Field => ({name, label, type: 'textarea', required})

const imageUpload = (name: string, label: string): Field => ({
    name,
    label,
    type: 'upload',
    relationTo: 'media',
    filterOptions: {mimeType: {like: 'image/'}},
})

const seo: Field[] = ['', 'Kk', 'En'].flatMap(suffix => {
    const locale = (suffix || 'RU').toUpperCase()
    return [
        text('seoTitle' + suffix, 'SEO · заголовок · ' + locale, false),
        textarea('seo' + suffix, 'SEO · описание · ' + locale, false),
    ]
})

async function writeAudit(req: PayloadRequest, event: string, subject: string) {
    await req.payload.create({
        collection: 'audit',
        overrideAccess: true,
        req,
        data: {actor: String(req.user?.id ?? 'init'), event, subject},
    })
}

const auditHooks: CollectionConfig['hooks'] = {
    afterChange: [
        async ({req, operation, collection, doc}) => {
            await writeAudit(req, operation, collection.slug + ' #' + doc.id)
        },
    ],
    afterDelete: [
        async ({req, collection, id}) => {
            await writeAudit(req, 'delete', collection.slug + ' #' + id)
        },
    ],
}

const users: CollectionConfig = {
    slug: 'users',
    labels: {singular: 'Сотрудник', plural: 'Сотрудники'},
    auth: {
        tokenExpiration: 3600,
        maxLoginAttempts: 5,
        lockTime: 600000,
        cookies: {sameSite: 'Lax', secure: env.SECURE_COOKIES === 'true'},
    },
    admin: {useAsTitle: 'email', defaultColumns: ['email', 'roles', 'updatedAt']},
    access: {
        admin: ({req}) => !!req.user?.roles?.length,
        create: superAdminOnly,
        update: superAdminOnly,
        delete: superAdminOnly,
        read: ({req}) => {
            if (hasRole(req.user, 'super-admin')) return true
            return req.user ? {id: {equals: req.user.id}} : false
        },
    },
    fields: [
        {
            name: 'roles',
            type: 'select',
            label: 'Права доступа',
            hasMany: true,
            required: true,
            options: [
                {label: 'Super Admin', value: 'super-admin'},
                {label: 'Editor · контент', value: 'editor'},
                {label: 'Recruiter · отклики', value: 'recruiter'},
            ],
            admin: {description: 'Можно назначить несколько ролей. Super Admin открывает все разделы.'},
        },
    ],
    hooks: {
        ...auditHooks,
        beforeChange: [
            ({data, originalDoc, req}) => {
                const editsSelf = req.user && originalDoc?.id === req.user.id
                const dropsSuperAdmin = data.roles && !data.roles.includes('super-admin')
                if (editsSelf && dropsSuperAdmin && hasRole(req.user, 'super-admin')) {
                    throw Error('Собственную роль Super Admin снимать нельзя')
                }
                return data
            },
        ],
        beforeDelete: [
            ({id, req}) => {
                if (req.user?.id === id) throw Error('Нельзя удалить себя')
            },
        ],
    },
}

const authors: CollectionConfig = {
    slug: 'authors',
    labels: {singular: 'Автор', plural: 'Авторы'},
    hooks: {
        ...auditHooks,
        beforeDelete: [
            async ({req, id}) => {
                // A post that exists only as a draft is invisible to a non-draft query, so check both.
                for (const draft of [false, true]) {
                    const linked = await req.payload.find({
                        collection: 'posts',
                        req,
                        where: {author: {equals: id}},
                        limit: 1,
                        depth: 0,
                        draft,
                        overrideAccess: true,
                    })
                    if (linked.docs.length) throw Error('Сначала переназначь статьи и черновики.')
                }
            },
        ],
    },
    access: editorial,
    admin: {useAsTitle: 'name'},
    fields: [
        text('name', 'Имя'),
        text('position', 'Должность'),
        textarea('bio', 'Об авторе', false),
        imageUpload('photo', 'Фотография'),
    ],
}

const posts: CollectionConfig = {
    slug: 'posts',
    labels: {singular: 'Статья', plural: 'Блог'},
    access: editorial,
    hooks: auditHooks,
    versions: {drafts: true},
    admin: {
        useAsTitle: 'title',
        preview: doc => doc?.id ? '/preview?post=' + Number(doc.id) + '#post/' + doc.slug : null,
    },
    fields: [
        {name: 'hiddenFromSite', type: 'checkbox', label: 'Скрыть с сайта', defaultValue: false},
        text('title', 'Заголовок'),
        {
            name: 'slug',
            type: 'text',
            required: true,
            unique: true,
            validate: (slug) => typeof slug === 'string' && /^[a-z0-9-]+$/.test(slug)
                || 'Используй латинские буквы, дефисы и цифры',
        },
        {name: 'author', label: 'Автор', type: 'relationship', relationTo: 'authors', required: true},
        text('category', 'Категория'),
        text('tags', 'Теги', false),
        textarea('intro', 'Анонс'),
        textarea('body', 'Текст · подзаголовки с ##'),
        {
            name: 'date',
            label: 'Дата публикации',
            type: 'date',
            required: true,
            defaultValue: () => new Date().toISOString(),
        },
        imageUpload('cover', 'Обложка'),
        {
            name: 'document',
            label: 'Документ',
            type: 'upload',
            relationTo: 'media',
            filterOptions: {mimeType: {equals: 'application/pdf'}},
        },
        ...seo,
    ],
}

const jobSeo: CollectionConfig = {
    slug: 'job-seo',
    labels: {singular: 'SEO вакансии', plural: 'SEO вакансий'},
    admin: {useAsTitle: 'job'},
    hooks: auditHooks,
    access: {
        ...editorial,
        read: ({req}) => hasRole(req.user, 'editor') || hasRole(req.user, 'recruiter'),
    },
    fields: [
        {
            name: 'job',
            label: 'ID вакансии Sobes',
            type: 'text',
            required: true,
            unique: true,
            validate: value => /^[1-9][0-9]*$/.test(String(value)) || 'Укажи числовой ID',
        },
        ...seo,
    ],
}

const owners: CollectionConfig = {
    slug: 'owners',
    labels: {singular: 'Ответственный', plural: 'Ответственные'},
    admin: {hidden: true},
    hooks: auditHooks,
    access: {
        read: ({req}) => hasRole(req.user, 'recruiter'),
        create: superAdminOnly,
        update: superAdminOnly,
        delete: superAdminOnly,
    },
    fields: [
        {name: 'job', type: 'text', required: true, unique: true},
        {name: 'staff', type: 'number', required: true, min: 1},
    ],
}

const media: CollectionConfig = {
    slug: 'media',
    labels: {singular: 'Медиафайл', plural: 'Медиа'},
    access: {...editorial, read: () => true},
    hooks: auditHooks,
    fields: [text('alt', 'Описание', false)],
    upload: {
        mimeTypes: ['image/webp', 'image/jpeg', 'image/png', 'application/pdf'],
        disableLocalStorage: true,
    },
}

const audit: CollectionConfig = {
    slug: 'audit',
    labels: {singular: 'Действие', plural: 'Журнал действий'},
    admin: {defaultColumns: ['createdAt', 'actor', 'event', 'subject']},
    access: {read: superAdminOnly, create: () => false, update: () => false, delete: () => false},
    fields: [
        text('actor', 'Пользователь'),
        text('event', 'Действие'),
        text('subject', 'Запись'),
    ],
}

const home: GlobalConfig = {
    slug: 'home',
    label: 'Главная и SEO',
    access: {read: editorOnly, update: editorOnly, readVersions: editorOnly},
    versions: {drafts: true},
    admin: {preview: () => '/preview'},
    hooks: {
        afterChange: [
            async ({req}) => {
                await writeAudit(req, 'update', 'home')
            },
        ],
    },
    fields: [
        text('title', 'Заголовок'),
        textarea('subtitle', 'Подзаголовок'),
        text('cta', 'Кнопка'),
        textarea('evp', 'О компании'),
        textarea('benefits', 'Преимущества · название | описание'),
        imageUpload('hero', 'Фото'),
        ...seo,
        text('jobsTitle', 'Вакансии · SEO title', false),
        textarea('jobsSeo', 'Вакансии · SEO description', false),
        text('blogTitle', 'Блог · SEO title', false),
        textarea('blogSeo', 'Блог · SEO description', false),
    ],
}

export default buildConfig({
    secret: env.PAYLOAD_SECRET!,
    sharp,
    typescript: {autoGenerate: false},
    db: postgresAdapter({
        pool: {connectionString: env.DATABASE_URL},
        push: env.LOCAL_BOOTSTRAP === 'yes',
    }),
    admin: {
        user: 'users',
        importMap: {baseDir},
        components: {beforeNavLinks: ['/components/DeskLink#DeskLink']},
    },
    i18n: {supportedLanguages: {ru, en}, fallbackLanguage: 'ru'},
    upload: {limits: {fileSize: 5000000}, abortOnLimit: true},
    collections: [users, posts, authors, jobSeo, owners, media, audit],
    globals: [home],
    plugins: [
        s3Storage({
            collections: {media: true},
            bucket: env.S3_BUCKET!,
            config: {
                region: 'us-east-1',
                endpoint: env.S3_ENDPOINT,
                forcePathStyle: true,
                credentials: {accessKeyId: env.S3_KEY!, secretAccessKey: env.S3_SECRET!},
            },
        }),
    ],
})
