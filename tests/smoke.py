"""Run only on a local disposable test instance. Creates synthetic records."""
import os, uuid, json, http.cookiejar, time, re
from urllib.request import Request, build_opener, HTTPCookieProcessor
from urllib.error import HTTPError
SITE='http://localhost:8080'
TEAM='http://127.0.0.1:8081'
MAIL=os.getenv('TEST_MAIL','http://127.0.0.1:8025')
suffix=uuid.uuid4().hex[:12]
def browser():
    return build_opener(HTTPCookieProcessor(http.cookiejar.CookieJar()))
guest,admin,member=browser(),browser(),browser()
def call(client,root,route,data=None,expected=(200,201),method=None):
    req=Request(root+route,None if data is None else json.dumps(data).encode(),
                headers={'Content-Type':'application/json','Origin':root},method=method)
    try:
        res=client.open(req,timeout=20)
    except HTTPError as err:
        res=err
    with res:
        assert res.status in expected, (route,res.status)
        if 'application/json' in res.headers.get('Content-Type',''):
            return json.load(res)
def team(path,data=None,**kwargs):
    return call(admin,TEAM,path,data,**kwargs)
def mailtext(to,marker):
    for _ in range(24):
        messages=call(guest,MAIL,'/api/v1/messages')['messages']
        for m in messages:
            if any(x['Address']==to for x in m['To']):
                txt=call(guest,MAIL,'/api/v1/message/'+m['ID'])['Text']
                if marker in txt:return txt
        time.sleep(1)
    raise AssertionError('mail not found')
for route in ('/admin','/api/users','/desk','/private/applications','/metrics'):
    call(guest,SITE,route,expected=(404,))
call(guest,TEAM,'/private/applications',expected=(401,))
call(guest,TEAM,'/login')
pw=os.getenv('FIRST_PASSWORD','Space-v5-demo!2026')
team('/api/users/login',{'email':'admin@space.test','password':pw})
assert team('/private/me')['roles']==['super-admin']
assert team('/api/users/me')['user']['email']=='admin@space.test'
assert team('/desk/directory')['staff']
if os.getenv('CHECK_DEMO_TEAM') == 'yes':
    roles = {u['email']: set(u['roles']) for u in team('/api/users?depth=0')['docs']}
    assert roles['hr@space.test'] == {'recruiter'}
    assert roles['art@space.test'] == {'editor'}
    assert roles['dana@space.test'] == {'editor', 'recruiter'}
assert isinstance(team('/private/vacancies'),list)
for resource in ('job-seo','owners','authors','posts?draft=true'):
    assert isinstance(team('/api/'+resource)['docs'],list)
# Confirm the Payload upload really is retrievable through the public S3 proxy.
media=team('/api/media?limit=1')['docs'][0]
from urllib.parse import quote
with guest.open(SITE+'/api/media/file/'+quote(media['filename']),timeout=25) as image:
    assert image.read(4)==b'RIFF'
# Create a synthetic author and verify that drafts stay private until publication.
author=team('/api/authors',dict(name='Автор '+suffix,position='Аналитик',photo=media['id']))['doc']
slug='story-'+suffix
fields=dict(title='Story '+suffix,slug=slug,author=author['id'],intro='Введение',category='Истории',
            body='Текст статьи',seoTitle='SEO '+suffix,seo='Описание '+suffix,_status='draft')
draft=team('/api/posts?draft=true',fields)['doc']
call(guest,SITE,'/blog/'+slug,expected=(404,))
team('/api/posts/'+str(draft['id']),dict(fields,_status='published'),method='PATCH')
with guest.open(SITE+'/blog/'+slug,timeout=20) as page:
    markup=page.read().decode()
    assert 'BlogPosting' in markup and fields['seoTitle'] in markup and author['name'] in markup
for hidden in (True,False):
    team('/api/posts/'+str(draft['id']),dict(hiddenFromSite=hidden,_status='published'),method='PATCH')
    call(guest,SITE,'/blog/'+slug,expected=(404,) if hidden else (200,))
    for path in ('/','/blog','/sitemap.xml'):
        with guest.open(SITE+path,timeout=20) as page:
            assert ('/blog/'+slug in page.read().decode()) != hidden
team('/api/posts/'+str(draft['id']),method='DELETE',expected=(200,204))
team('/api/authors/'+str(author['id']),method='DELETE',expected=(200,204))
print('OK: sign-in, roles, CMS media, author, draft isolation and public article SEO',flush=True)
call(admin,TEAM,'/desk')
team('/private/sync',{'mode':'ok'})
catalog=call(guest,SITE,'/open/catalog')
assert len(catalog['jobs'])==16
for route,needle in [('/','Обучение и профессиональный рост'),('/about','Культура и развитие'),('/vacancies/56112','JobPosting'),('/blog/kak-pereyti-v-novuyu-sferu','BlogPosting'),('/sitemap.xml','/vacancies/56112')]:
    with guest.open(SITE+route) as response:
        html=response.read().decode()
        assert needle in html,route
        if route!='/sitemap.xml':
            assert 'name="description"' in html and 'rel="canonical"' in html and SITE+route in html
call(guest,SITE,'/api/job-seo',expected=(404,))
call(guest,SITE,'/vacancies/99999990',expected=(404,))
email='demo-'+suffix+'@example.org'
from pathlib import Path
pdf=Path(__file__).with_name('Example-CV.pdf').read_bytes()
def apply(consent='on',expected=(200,),file=pdf,phone='+7 700 000 00 00',address=email):
    boundary='Space'+suffix
    fields={'fullName':'Демо Кандидат','job':'56112','email':address,'motivation':'Первая строка\nВторая строка','phone':phone,'consent':consent}
    body=b''.join(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k,v in fields.items())
    body+=f'--{boundary}\r\nContent-Disposition: form-data; name="resume"; filename="cv.pdf"\r\nContent-Type: application/pdf\r\n\r\n'.encode()+file+f'\r\n--{boundary}--\r\n'.encode()
    req=Request(SITE+'/open/apply',body,headers={'Origin':SITE,'Content-Type':'multipart/form-data; boundary='+boundary})
    try: response=guest.open(req,timeout=20)
    except HTTPError as error: response=error
    with response: assert response.status in expected,response.status
apply(consent='',expected=(422,))
apply(phone='',expected=(422,))
apply(file=b'not a document',expected=(422,))
apply()
apply(expected=(409,))
apps=team('/private/applications')
entry=next(x for x in apps if x['email']==email)
assert entry['motivation']=='Первая строка\nВторая строка'
assert entry['fullName']=='Демо Кандидат' and entry['ext']=='.pdf'
path='/private/resume?id='+str(entry['id'])
call(guest,TEAM,path,expected=(401,))
with admin.open(TEAM+path,timeout=20) as attachment:
    assert attachment.read()==pdf
team('/private/review',{'id':entry['id']},expected=(422,))
seeded=next(x for x in apps if x['email']=='analytics@example.org')
assert 'example' in [x['state'] for x in team('/private/review',{'id':seeded['id']})]
team('/private/stage',{'id':entry['id'],'stage':'short'})
updated=next(x for x in team('/private/applications') if x['id']==entry['id'])
assert updated['stage']=='short'
staff=dict(email='staff-'+suffix+'@example.org',password='TEST-'+suffix+'!7')
person=team('/api/users',dict(staff,roles=['editor']))['doc']
call(member,TEAM,'/api/users/login',staff)
call(member,TEAM,'/private/applications',expected=(403,))
call(member,TEAM,'/desk/directory',expected=(403,))
call(member,TEAM,'/private/vacancy-status',dict(id='56112',closed=True),expected=(403,))
call(member,TEAM,path,expected=(403,))
team('/api/users/'+str(person['id']),{'roles':['editor','recruiter']},method='PATCH')
call(member,TEAM,'/api/users/login',staff)
call(member,TEAM,'/private/applications')
directory=call(member,TEAM,'/desk/directory')
assert person['id'] in [u['id'] for u in directory['staff']]
call(member,TEAM,'/api/owners',dict(job='56112',staff=person['id']),expected=(403,))
assignment=team('/api/owners',dict(job='test-'+suffix,staff=person['id']))['doc']
assert assignment['staff']==person['id']
team('/api/owners/'+str(assignment['id']),method='DELETE',expected=(200,204))
call(member,TEAM,'/private/stats',expected=(403,))
local=dict(title='QA '+suffix,city='Алматы',body='Тест',dir=0,format='office',type='full',meta={'seoTitle':'QA '+suffix})
doc=team('/private/vacancies',local)
with guest.open(SITE+'/vacancies/'+doc['id'],timeout=20) as page:
    assert local['meta']['seoTitle'] in page.read().decode()
assert doc['manual'] and doc['staff'] and doc['meta']==local['meta']
team('/private/vacancies',dict(local,id='56112'),expected=(409,))
live=team('/private/sync',{'mode':'ok'})
posted=next(x for x in live['jobs'] if x['id']==doc['id'])
assert posted['meta']==doc['meta'] and 'staff' not in posted
team('/private/vacancies',dict(local,id=doc['id'],closed=True))
assert not any(x['id']==doc['id'] for x in call(guest,SITE,'/open/catalog')['jobs'])
team('/private/vacancy-status',dict(id='56112',closed=True))
assert not any(x['id']=='56112' for x in team('/private/sync',{'mode':'ok'})['jobs'])
apply(expected=(409,),address='other-'+email)
call(guest,SITE,'/vacancies/56112',expected=(404,))
assert any(x['id']=='56112' and x['closed'] for x in team('/private/vacancies'))
team('/private/vacancy-status',dict(id='56112',closed=False))
assert any(x['id']=='56112' for x in call(guest,SITE,'/open/catalog')['jobs'])
test=team('/private/sync',{'mode':'offline'})
assert test['error'] and test['jobs']==catalog['jobs']
call(guest,SITE,'/open/subscribe',dict(email=email,filters={'q':'SQL','city':'Алматы'},consent=True))
confirm=mailtext(email,'#confirm/')
call(guest,SITE,'/open/confirm',dict(token=re.search('#confirm/([a-f0-9]+)',confirm)[1]))
team('/private/sync',{'mode':'new'})
alert=mailtext(email,'/vacancies/990001')
call(guest,SITE,'/open/unsubscribe',dict(token=re.search('#unsubscribe/([a-f0-9-]+)',alert)[1]))
team('/private/sync',{'mode':'ok'})
print('OK: perimeter, authorization, access changes, application, review, stage, fallback, email and unsubscribe')
