process.env.JWT_SECRET =
  'test-only-secret-that-is-long-enough-for-automated-tests'
process.env.JWT_EXPIRES_IN = '1h'

const assert = require('node:assert/strict')
const { after, before, test } = require('node:test')
const mongoose = require('mongoose')
const request = require('supertest')
const { MongoMemoryServer } = require('mongodb-memory-server')
const app = require('../app')
const User = require('../models/User')

let mongoServer

before(async () => {
  mongoServer = await MongoMemoryServer.create()
  await mongoose.connect(mongoServer.getUri())
})

after(async () => {
  await mongoose.disconnect()
  if (mongoServer) await mongoServer.stop()
})

test('authentication, applications, interviews, validation, and ownership APIs', async () => {
  const email = `dev-${Date.now()}@example.com`
  const registration = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Taylor Dev', email, password: 'strong-pass-123' })
    .expect(201)

  assert.ok(registration.body.token)
  assert.equal(registration.body.user.email, email)
  assert.equal('password' in registration.body.user, false)
  const savedUser = await User.findOne({ email }).select('+password')
  assert.notEqual(savedUser.password, 'strong-pass-123')
  assert.match(savedUser.password, /^\$2/)
  const token = registration.body.token
  const auth = { Authorization: `Bearer ${token}` }

  await request(app)
    .post('/api/auth/register')
    .send({ name: 'Taylor Dev', email, password: 'strong-pass-123' })
    .expect(409)
  await request(app)
    .post('/api/auth/register')
    .send({ name: '', email: 'not-an-email', password: 'short' })
    .expect(400)

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: email.toUpperCase(), password: 'strong-pass-123' })
    .expect(200)
  assert.ok(login.body.token)
  await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'wrong-password' })
    .expect(401)
  await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"email":')
    .expect(400)
  await request(app)
    .get('/api/auth/me')
    .set({ Authorization: 'Bearer not-a-real-token' })
    .expect(401)

  const currentUser = await request(app)
    .get('/api/auth/me')
    .set(auth)
    .expect(200)
  assert.equal(currentUser.body.user.email, email)
  await request(app).get('/api/auth/me').expect(401)
  await request(app).get('/api/applications').expect(401)
  await request(app).get('/api/interviews').expect(401)
  await request(app).get('/api/health').expect(200)
  const localhostCors = await request(app)
    .get('/api/health')
    .set('Origin', 'http://localhost:5173')
    .expect(200)
  assert.equal(localhostCors.headers['access-control-allow-origin'], 'http://localhost:5173')
  const loopbackCors = await request(app)
    .get('/api/health')
    .set('Origin', 'http://127.0.0.1:5173')
    .expect(200)
  assert.equal(loopbackCors.headers['access-control-allow-origin'], 'http://127.0.0.1:5173')
  const loopbackPreflight = await request(app)
    .options('/api/auth/register')
    .set('Origin', 'http://127.0.0.1:5173')
    .set('Access-Control-Request-Method', 'POST')
    .set('Access-Control-Request-Headers', 'content-type')
    .expect(204)
  assert.equal(
    loopbackPreflight.headers['access-control-allow-origin'],
    'http://127.0.0.1:5173',
  )
  const rejectedCors = await request(app)
    .get('/api/health')
    .set('Origin', 'https://untrusted.example')
    .expect(200)
  assert.equal(rejectedCors.headers['access-control-allow-origin'], undefined)
  await request(app).get('/api/does-not-exist').expect(404)

  const createApplicationResponse = await request(app)
    .post('/api/applications')
    .set(auth)
    .send({
      companyName: 'Northwind Labs',
      jobRole: 'Software Developer Intern',
      jobType: 'Internship',
      workMode: 'Hybrid',
      applicationDate: '2026-12-01',
      status: 'Applied',
      jobUrl: 'https://example.com/jobs/123',
      notes: 'Follow up next week',
    })
    .expect(201)
  const applicationId = createApplicationResponse.body.application._id
  assert.equal(createApplicationResponse.body.application.companyName, 'Northwind Labs')

  await request(app)
    .post('/api/applications')
    .set(auth)
    .send({ companyName: 'Bad status', jobRole: 'Developer', status: 'Hired' })
    .expect(400)
  await request(app)
    .post('/api/applications')
    .set(auth)
    .send({
      companyName: 'Invalid date',
      jobRole: 'Developer',
      applicationDate: '2026-02-31',
    })
    .expect(400)

  await request(app)
    .post('/api/applications')
    .set(auth)
    .send({
      companyName: 'Older Example',
      jobRole: 'Product Intern',
      applicationDate: '2026-10-01',
      status: 'Rejected',
    })
    .expect(201)
  await request(app)
    .post('/api/applications')
    .set(auth)
    .send({
      companyName: 'Ambiguous date',
      jobRole: 'Developer',
      applicationDate: '12/31/2026',
    })
    .expect(400)

  const list = await request(app)
    .get('/api/applications?search=northwind&status=Applied&sort=desc')
    .set(auth)
    .expect(200)
  assert.equal(list.body.applications.length, 1)
  assert.equal(list.body.pagination.total, 1)
  const oldestFirst = await request(app)
    .get('/api/applications?sort=asc&page=1&limit=1')
    .set(auth)
    .expect(200)
  assert.equal(oldestFirst.body.applications[0].companyName, 'Older Example')
  assert.equal(oldestFirst.body.pagination.pages, 2)
  const newestFirst = await request(app)
    .get('/api/applications?sort=desc&page=1&limit=1')
    .set(auth)
    .expect(200)
  assert.equal(newestFirst.body.applications[0].companyName, 'Northwind Labs')
  await request(app)
    .get('/api/applications?sort=sideways')
    .set(auth)
    .expect(400)
  await request(app)
    .get('/api/applications?status=Applied&status=Rejected')
    .set(auth)
    .expect(400)

  const applicationDetail = await request(app)
    .get(`/api/applications/${applicationId}`)
    .set(auth)
    .expect(200)
  assert.equal(applicationDetail.body.application.jobRole, 'Software Developer Intern')
  await request(app).get('/api/applications/not-an-id').set(auth).expect(400)

  const updatedApplication = await request(app)
    .patch(`/api/applications/${applicationId}`)
    .set(auth)
    .send({ location: 'Toronto', notes: 'Recruiter emailed' })
    .expect(200)
  assert.equal(updatedApplication.body.application.location, 'Toronto')
  await request(app)
    .patch(`/api/applications/${applicationId}`)
    .set(auth)
    .send({})
    .expect(400)

  const updatedStatus = await request(app)
    .patch(`/api/applications/${applicationId}/status`)
    .set(auth)
    .send({ status: 'Interview Scheduled' })
    .expect(200)
  assert.equal(updatedStatus.body.application.status, 'Interview Scheduled')

  const otherRegistration = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Other User',
      email: `other-${Date.now()}@example.com`,
      password: 'strong-pass-456',
    })
    .expect(201)
  const otherAuth = { Authorization: `Bearer ${otherRegistration.body.token}` }
  const otherApplication = await request(app)
    .post('/api/applications')
    .set(otherAuth)
    .send({ companyName: 'Private Co', jobRole: 'Engineer' })
    .expect(201)
  await request(app)
    .get(`/api/applications/${applicationId}`)
    .set(otherAuth)
    .expect(404)
  const otherApplicationList = await request(app)
    .get('/api/applications')
    .set(otherAuth)
    .expect(200)
  assert.equal(otherApplicationList.body.pagination.total, 1)
  assert.equal(otherApplicationList.body.applications[0].companyName, 'Private Co')

  const futureDate = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)
  const createInterviewResponse = await request(app)
    .post('/api/interviews')
    .set(auth)
    .send({
      jobApplicationId: applicationId,
      interviewRound: 'Technical interview',
      interviewDate: futureDate,
      interviewTime: '14:30',
      meetingLink: 'https://meet.example.com/room',
      preparationNotes: 'Review data structures',
    })
    .expect(201)
  const interviewId = createInterviewResponse.body.interview._id
  assert.equal(
    createInterviewResponse.body.interview.jobApplicationId.companyName,
    'Northwind Labs',
  )

  await request(app)
    .post('/api/interviews')
    .set(auth)
    .send({
      jobApplicationId: applicationId,
      interviewRound: 'Technical',
      interviewDate: futureDate,
      interviewTime: '25:60',
    })
    .expect(400)
  await request(app)
    .post('/api/interviews')
    .set(auth)
    .send({
      jobApplicationId: otherApplication.body.application._id,
      interviewRound: 'Private interview',
      interviewDate: futureDate,
      interviewTime: '10:00',
    })
    .expect(404)

  const interviewList = await request(app)
    .get('/api/interviews')
    .set(auth)
    .expect(200)
  assert.equal(interviewList.body.interviews.length, 1)
  const otherInterviewList = await request(app)
    .get('/api/interviews')
    .set(otherAuth)
    .expect(200)
  assert.equal(otherInterviewList.body.interviews.length, 0)

  const upcoming = await request(app)
    .get('/api/interviews/upcoming')
    .set(auth)
    .expect(200)
  assert.equal(upcoming.body.interviews.length, 1)
  const pastInterview = await request(app)
    .post('/api/interviews')
    .set(auth)
    .send({
      jobApplicationId: applicationId,
      interviewRound: 'Past interview',
      interviewDate: '2020-01-01',
      interviewTime: '10:00',
    })
    .expect(201)
  const upcomingAfterPast = await request(app)
    .get('/api/interviews/upcoming')
    .set(auth)
    .expect(200)
  assert.equal(upcomingAfterPast.body.interviews.length, 1)
  await request(app)
    .delete(`/api/interviews/${pastInterview.body.interview._id}`)
    .set(auth)
    .expect(204)

  const interviewDetail = await request(app)
    .get(`/api/interviews/${interviewId}`)
    .set(auth)
    .expect(200)
  assert.equal(interviewDetail.body.interview.interviewRound, 'Technical interview')

  const updatedInterview = await request(app)
    .patch(`/api/interviews/${interviewId}`)
    .set(auth)
    .send({ interviewRound: 'Final round', interviewTime: '15:00' })
    .expect(200)
  assert.equal(updatedInterview.body.interview.interviewRound, 'Final round')
  await request(app)
    .patch(`/api/interviews/${interviewId}`)
    .set(auth)
    .send({ interviewTime: '9am' })
    .expect(400)

  await request(app)
    .get(`/api/interviews/${interviewId}`)
    .set(otherAuth)
    .expect(404)

  await request(app)
    .delete(`/api/interviews/${interviewId}`)
    .set(auth)
    .expect(204)
  await request(app)
    .get(`/api/interviews/${interviewId}`)
    .set(auth)
    .expect(404)

  const linkedInterview = await request(app)
    .post('/api/interviews')
    .set(auth)
    .send({
      jobApplicationId: applicationId,
      interviewRound: 'Cleanup test',
      interviewDate: futureDate,
      interviewTime: '11:00',
    })
    .expect(201)

  await request(app)
    .delete(`/api/applications/${applicationId}`)
    .set(auth)
    .expect(204)
  await request(app)
    .get(`/api/applications/${applicationId}`)
    .set(auth)
    .expect(404)
  await request(app)
    .get(`/api/interviews/${linkedInterview.body.interview._id}`)
    .set(auth)
    .expect(404)
})
