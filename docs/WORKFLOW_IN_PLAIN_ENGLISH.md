# One Complete Workflow

---

## 1. The short version

One run creates a brand-new university from nothing, then drives it all the way to a finished result.

Seven roles take part. Each one hands something to the next, like a relay. Nobody can skip ahead, because each role needs something the previous role produced. The Administrator has the first word and the last word.

The whole journey is one command. Nothing is typed by hand in between.

---

## 2. The story of one workflow

### The Platform Administrator creates the university

The Platform Administrator works on the control panel, above all the universities. This person creates a new university: a name, a short code, and the name and email of the person who will run it.

The system then prints a one-time password. It is shown once and never stored. It is the only way the new university's Administrator can get in for the first time.

That is the Platform Administrator's whole job here. They create the university and hand over the keys. They never look inside it.

### The new Administrator takes over

The new Administrator signs in with that one-time password and immediately replaces it with a permanent one.

From this moment the university is real and independent. Its Administrator owns everything inside it, and nobody from the platform side can reach in.

### The Administrator builds the academic structure

This is the largest piece of work in the whole journey, and it belongs to one person.

The Administrator first lays down the shape of the university: a programme, the regulations that govern it, an academic year, a teaching session, a course, and finally a subject. Each one needs the one before it. That is not bureaucracy, it is how a university is shaped. A subject cannot exist without a course. A course cannot exist without a regulation. And so on.

Then the Administrator makes the exam real. A paper is drafted, broken into sections with a total number of questions, and given the official question paper and the marking scheme as documents. Once the numbers agree and the documents are in place, the paper is submitted and locked. A marking scheme is prepared alongside it and frozen, so it cannot drift while marking is happening.

Next the Administrator sets up the evaluation centre: the physical place where scripts will be scanned and marked. The system checks that the centre is genuinely ready, and only then is it switched on.

### The Administrator brings in the Chairman and the User Manager

The Administrator creates the Chairman, tied to a programme, and the User Manager, who will handle day-to-day account creation from here on.

Notice what the Administrator does not do. The Administrator does not create the Chief Examiner, does not create the Evaluators, and does not create the Scanner Operator. Those people are created by the roles above and below them. That is deliberate.

And the Administrator never types anyone's password. Each new person receives a one-time password of their own, and sets their own permanent password on their first visit.

### The Chairman nominates a Chief Examiner

The Chairman owns a programme. The Chairman registers the person who will run the examination for a subject as a Chief Examiner, and then nominates them.

Registering alone is not enough. The Chief Examiner gets no login until the nomination happens, and the nomination is what produces that one-time password.

The Chief Examiner signs in, accepts the nomination, and only after accepting does the workspace open.

### The Chief Examiner builds the marking team

The Chief Examiner registers the Evaluators and nominates each one into the team. Again, each Evaluator receives a one-time password and sets their own permanent password.

At this point the people are in place, but nothing has been scanned and nothing has been marked.

### The User Manager creates the Scanner Operator

A small but genuine delegation: the Administrator created the User Manager, and the User Manager creates the Scanner Operator. This proves account creation can be handed to someone else without handing over the whole university.

The Scanner Operator is tied to the evaluation centre, because that is where they physically work.

### The Scanner Operator turns paper into digital scripts

The Scanner Operator picks the submitted paper, registers the script, and captures it page by page. Every page is uploaded and then verified against a fingerprint, so a corrupted or half-finished page cannot slip through.

When all pages are in, the Scanner Operator closes the scan. The script is now safely stored.

Scripts are grouped into packets. Once the packet is complete, the Scanner Operator submits it. A submitted packet is the signal the Chief Examiner has been waiting for.

### The Administrator relaxes the security policy

Before marking can begin, the Administrator deliberately turns off the strictest session controls: the minimum time a person must sit before submitting, and the hardest camera and display requirements.

This is not a bypass of the face check. It is the documented Administrator control. Without it, every Evaluator would be forced to sit for the full minimum time before being allowed to submit, which would make an automated run impossible. The face identity checks remain entirely in place.

### The Evaluator proves who they are, then marks

This is the most human part of the journey, and it has several separate gates.

The Evaluator signs in and is asked to register their face. The camera starts, the system checks there is one face in view, that it is a real person and not a photograph, and that the picture is good enough. Once that passes, enrolment is complete. Enrolment is a one-time thing, tied to the person.

Then there is a second, separate face check: attendance. This proves the person is present today, and it is recorded against that particular signed-in session. This distinction matters enormously, and it is where most confusion begins. The face check completed in the browser belongs to the browser's session. A separate background connection opened with the same account has passed nothing, and is correctly refused. It is like a pass at a door: holding the same pass as someone else does not get you through your own door.

Once attendance is recorded, the Chief Examiner can allocate the packet. Allocation is refused until then.

The Evaluator opens the script, acknowledges the marking instructions, allows their location to be shared, and passes a secure-evaluation check that confirms the camera, the face, the screens and the headphones are in order. Only then does the marking screen open.

They mark question by question. Nonsense marks are refused. When the application allows submission, they submit. A completion report then goes to the Chief Examiner.

One rule worth remembering: an Evaluator holds only one packet at a time. The packet must be fully marked and submitted before the next one can be handed over.

### The Chief Examiner moderates

Moderation is a required stage, not an optional extra. Once the Evaluator submits, the Chief Examiner cannot pass the work on until moderation is done.

The Chief Examiner first selects the submitted work for moderation, which creates a moderation operation. The application then requires samples to be reviewed before any decision is allowed, so the Chief Examiner reviews the samples and records that each was seen.

Only after the samples are reviewed does the Chief Examiner give the decision: approve. That approval produces a moderation report, which the Chief Examiner sends onward to the Chairman.

This sequence is enforced by the application itself. Select, review the samples, then decide. Any attempt to decide first is refused.

### The Chairman forwards the report

The Chairman receives the moderation report and forwards it to the Administrator. Forwarding is what makes the report visible on the Administrator's side.

### The Administrator receives the result

Finally, the Administrator opens their own view and sees a result for every script. Each row shows the paper, the script, who marked it, its status, and its total. The Administrator also sees the forwarded moderation report, which confirms the marking was reviewed before it was sent.

Alongside the on-screen view, the system writes a results page and a results file, plus a one-page milestone summary. That summary lists each business step with the evidence that it happened, and ends with a plain verdict: either the whole journey completed, or it did not.

That is the end of the workflow. The university was created from nothing, evaluated, moderated, and the Administrator has the result in hand.

---

## 3. Who does what

### Platform Administrator
The gatekeeper above all universities. Creates new universities and hands over the first password. Cannot see inside any university, cannot run any of its work, cannot touch its data. Deliberately kept outside, on purpose.

### University Administrator
The owner of one university. Builds the entire academic structure, prepares and locks the paper and marking scheme, sets up and switches on the evaluation centre, creates the Chairman and the User Manager, controls the security policy, and is the person who finally receives the results. The busiest role in the journey by a wide margin.

### Chairman
The academic owner of a programme. Registers the Chief Examiner and nominates them. The nomination is what creates that person's access. Later, receives the Chief Examiner's moderation report and forwards it to the Administrator.

### Chief Examiner
Runs the examination for a subject. Accepts the nomination, registers and nominates the Evaluators, allocates the scanned packet to them, moderates the marked work, and sends the moderation report back to the Chairman. Cannot allocate until the Evaluator has proved attendance. Cannot decide moderation before reviewing the samples. Cannot review work that has not been submitted.

### Evaluator
The only role that actually marks. Proves identity by face, proves attendance by face, passes the secure-evaluation check, then marks the script question by question and submits. Works inside a monitored session, one packet at a time.

### Scanner Operator
Turns paper into digital scripts. Works only at the assigned centre, only on a submitted paper, captures each page and verifies it, closes the scan, and submits the packet. A packet becomes available to the Chief Examiner only after the Scanner Operator submits it.

### User Manager
Onboards ordinary university users. Creates accounts, chooses the role and the centre, and issues a one-time password. Runs the account creation the Administrator handed over. Cannot grant more access than its own role allows, and cannot touch the security policy.

---

## 4. Why the order matters

The order is not a preference. Each step produces something the next step physically needs.

The academic structure must exist before a paper can be attached to it. The paper must be submitted before anything can be scanned. The evaluation centre must be switched on before people can be attached to it. The Chief Examiner must accept a nomination before building a team. The packet must be submitted before it can be allocated. Attendance must be recorded before allocation is allowed. Work must be submitted before it can be moderated. Moderation must be approved before a report exists. A report must be forwarded before the Administrator can see it.

That is why a failure near the beginning stops everything after it, and why a failure near the end leaves a great deal of correct work behind. When something goes wrong, the useful question is which of these links broke.

---

## 5. What can stop the journey

A few things will genuinely halt the run, and it helps to recognise them.

A person is required at the camera, twice: once to register a face, and once to prove attendance. No automation can honestly do that part, and it should not try.

The face detection depends on downloading a model from an external service. If that download is blocked or refused, the camera still shows a picture, but the system reports that face detection is unavailable. That is a real defect in the product, not a problem with the test.

The background connection used to drive the system must belong to the same signed-in session that passed the face check. Otherwise the system correctly refuses, asking for face verification to be completed. That is the system working properly.

Finally, the Administrator's security policy governs how long an Evaluator must wait before submitting. If that policy is left strict, submission is simply not permitted early, and waiting is the only cure.

---

## 6. In one paragraph

The Platform Administrator creates a university and hands over a one-time password. The Administrator builds its academic structure, submits the paper and marking scheme, switches on the evaluation centre, and creates a Chairman and a User Manager. The Chairman registers and nominates a Chief Examiner. The Chief Examiner accepts, registers the Evaluators, and waits. The User Manager creates a Scanner Operator, who digitises the script and submits the packet. The Evaluator proves their face, proves attendance, passes the secure check and marks the script. The Chief Examiner selects the work for moderation, reviews the samples, approves it, and sends the moderation report to the Chairman, who forwards it to the Administrator. The Administrator opens their view and sees a result for every script, with the moderation report confirming it was reviewed. University created, evaluated, moderated, reported. Done.
