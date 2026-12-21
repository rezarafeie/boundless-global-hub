
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./contexts/LanguageContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { AuthProvider } from "./contexts/AuthContext";
import { BlackFridayProvider } from "./contexts/BlackFridayContext";
import { shouldShowMessengerOnly, shouldShowShortlinkOnly } from "./utils/subdomainDetection";

// Import all pages
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Unsubscribe from "./pages/Unsubscribe";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import Magazine from "./pages/Magazine";
import CourseArchive from "./pages/CourseArchive";
import FreeCourses from "./pages/FreeCourses";
import PaidCourses from "./pages/PaidCourses";
import Support from "./pages/Support";
import Checkout from "./pages/Checkout";
import PaymentRequest from "./pages/PaymentRequest";
import Enroll from "./pages/Enroll";
import EnrollSuccess from "./pages/EnrollSuccess";
import EnrollPending from "./pages/EnrollPending";
import EnrollAdmin from "./pages/EnrollAdmin";
import EnrollReject from "./pages/EnrollReject";
import EnrollmentAdmin from "./pages/EnrollmentAdmin";
import SocialLayout from "./pages/Admin/Social/SocialLayout";
import SocialDashboard from "./pages/Admin/Social/SocialDashboard";
import SocialInbox from "./pages/Admin/Social/SocialInbox";
import SocialAccounts from "./pages/Admin/Social/SocialAccounts";
import SocialComments from "./pages/Admin/Social/SocialComments";
import SocialLeads from "./pages/Admin/Social/SocialLeads";
import SocialPosts from "./pages/Admin/Social/SocialPosts";
import SocialSettings from "./pages/Admin/Social/SocialSettings";
import SocialPlanner from "./pages/Admin/Social/SocialPlanner";
import SocialAnalytics from "./pages/Admin/Social/SocialAnalytics";
import SocialKnowledge from "./pages/Admin/Social/SocialKnowledge";
import SocialNotifications from "./pages/Admin/Social/SocialNotifications";
import EnrollmentEmailAdmin from "./pages/EnrollmentEmailAdmin";
import EnrollmentDetails from "./pages/EnrollmentDetails";
import AdminEnrollmentDetails from "./pages/AdminEnrollmentDetails";
import CourseManagement from "./pages/Course/CourseManagement";
import CourseAccess from "./pages/CourseAccess";

// SSO pages
import SSOAccess from "./pages/SSOAccess";
import ShortCourseLogin from "./pages/ShortCourseLogin";
import SSOLogin from "./pages/SSOLogin";

// Course pages
import MetaverseLanding from "./pages/Courses/MetaverseLanding";
import InstagramLanding from "./pages/Courses/InstagramLanding";
import InstagramEssentialsLanding from "./pages/Courses/InstagramEssentialsLanding";
import BoundlessLanding from "./pages/Courses/BoundlessLanding";
import BlackFridayLanding from "./pages/BlackFridayLanding";
import YaldaLanding from "./pages/YaldaLanding";
import FreeCourseLanding from "./pages/Courses/FreeCourseLanding";
import SmartPackLanding from "./pages/Courses/SmartPackLanding";
import ServitLanding from "./pages/Courses/ServitLanding";
import RescueProjectLanding from "./pages/Courses/RescueProjectLanding";
import IranLanding from "./pages/Courses/IranLanding";
import IranCCLanding from "./pages/Courses/IranCCLanding";
import BoundlessCCLanding from "./pages/Courses/BoundlessCCLanding";
import IRClassLanding from "./pages/Courses/IRClassLanding";

// Course access and view pages
import FreeCourseStart from "./pages/Course/FreeCourseStart";
import FreeCourseView from "./pages/Course/FreeCourseView";
import PaidCourseStart from "./pages/Course/PaidCourseStart";
import PaidCourseView from "./pages/Course/PaidCourseView";
import MetaverseFreePage from "./pages/Course/MetaverseFreePage";
import ChangeCoursePage from "./pages/Course/ChangeCoursePage";
import AmericanBusinessPage from "./pages/Course/AmericanBusinessPage";
import BoundlessTastePage from "./pages/Course/BoundlessTastePage";
import PassiveIncomePage from "./pages/Course/PassiveIncomePage";
import SmartLifePage from "./pages/Course/SmartLifePage";
import CrisisProjectPage from "./pages/Course/CrisisProjectPage";
import CrisisSlidesPage from "./pages/Course/CrisisSlidesPage";

// Course access pages
import TaghirAccess from "./pages/Course/Access/TaghirAccess";
import BoundlessTasteAccess from "./pages/Course/Access/BoundlessTasteAccess";
import AmericanBusinessAccess from "./pages/Course/Access/AmericanBusinessAccess";
import PassiveIncomeAccess from "./pages/Course/Access/PassiveIncomeAccess";

// Hub and admin pages
import BorderlessHub from "./pages/BorderlessHub";
import BorderlessHubChat from "./pages/BorderlessHubChat";
import BorderlessHubMessenger from "./pages/BorderlessHubMessenger";
import BorderlessHubAdmin from "./pages/BorderlessHubAdmin";
import BorderlessHubMessengerAdmin from "./pages/BorderlessHubMessengerAdmin";
import BorderlessHubUnifiedAdmin from "./pages/BorderlessHubUnifiedAdmin";
import BorderlessHubSupportDashboard from "./pages/BorderlessHubSupportDashboard";
import MessengerPending from "./pages/MessengerPending";

// Assessment and other pages
import AssessmentCenter from "./pages/AssessmentCenter";
import TestLanding from "./pages/Assessment/TestLanding";
import BoundlessSmartTest from "./pages/Assessment/BoundlessSmartTest";
import Dashboard from "./pages/Dashboard/Dashboard";
import UserDashboard from "./pages/Dashboard";
import InstructorProfile from "./pages/InstructorProfile";
import AIAssistant from "./pages/AIAssistant";
import SolidarityLanding from "./pages/Solidarity/SolidarityLanding";
import TelegramRedirect from "./pages/Redirect/TelegramRedirect";
import Start from "./pages/Start";
import RezaRafiei from "./pages/RezaRafiei";

// English pages
import EnIndex from "./pages/en/Index";
import EnFreeCourses from "./pages/en/FreeCourses";
import EnPaidCourses from "./pages/en/PaidCourses";
import EnCourseArchive from "./pages/en/CourseArchive";
import EnAssessmentCenter from "./pages/en/AssessmentCenter";

// User Hub page
import UserHub from "./pages/UserHub";

// Bio Links page
import BioLinks from "./pages/BioLinks";
import BoundlessDeposit from "./pages/BoundlessDeposit";

// Messenger App (for subdomain)
import MessengerApp from "./pages/MessengerApp";
import MessengerProfile from "./pages/MessengerProfile";

// Short link redirect page
import ShortLinkRedirect from "./pages/ShortLinkRedirect";

// Smart Test pages
import SmartTest from "./pages/SmartTest";
import SmartTestResults from "./pages/SmartTestResults";

// Import the new component
import CourseContentManagement from "./pages/Course/CourseContentManagement";
import CourseCreate from "./pages/Admin/CourseCreate";
import CourseEdit from "./pages/Admin/CourseEdit";
import AssignmentsList from "./pages/Admin/Assignments/AssignmentsList";
import ChallengesAdmin from "./pages/Admin/Challenges/ChallengesAdmin";
import ChallengeBuilder from "./pages/Admin/Challenges/ChallengeBuilder";
import ChallengesHome from "./pages/Challenges/ChallengesHome";
import ChallengePage from "./pages/Challenges/ChallengePage";
import AssignmentEditor from "./pages/Admin/Assignments/AssignmentEditor";
import AssignmentSubmissions from "./pages/Admin/Assignments/AssignmentSubmissions";
import WebinarLogin from "./pages/WebinarLogin";
import WebinarRegistration from "./pages/WebinarRegistration";
import WebinarAdmin from "./pages/WebinarAdmin";
import WebinarWatch from "./pages/WebinarWatch";
import WebinarHostPanel from "./pages/WebinarHostPanel";
import WebinarEdit from "./pages/WebinarEdit";
import WebinarFollowups from './pages/WebinarFollowups';
import WebinarAnalytics from './pages/WebinarAnalytics';

// User Management components
import UsersOverview from "./pages/UsersOverview";
import UserDetail from "./pages/UserDetail";

// Test Admin components
import EnrollAdminTests from "./pages/EnrollAdminTests";
import BoundlessSmartTestSubmissions from "./pages/Admin/BoundlessSmartTestSubmissions";
import SupportActivations from "./pages/Admin/SupportActivations";
import CallDetail from "./pages/Admin/CallCenter/CallDetail";
import TelegramUsers from "./pages/Admin/TelegramUsers";
import TestEnrollmentAdminDetails from "./pages/TestEnrollmentAdminDetails";

// Test components
import Tests from "./pages/Tests";
import TestAccess from "./pages/TestAccess";
import TestResult from "./pages/TestResult";
import TestEnrollmentSuccessPage from "./pages/TestEnrollmentSuccessPage";
import AnalyticsTracker from "./components/Analytics/AnalyticsTracker";

// App View Components
import AppDashboard from "./pages/App/AppDashboard";
import AppMyCourses from "./pages/App/AppMyCourses";
import AppCourseDetail from "./pages/App/AppCourseDetail";
import AppLessonView from "./pages/App/AppLessonView";
import AppTests from "./pages/App/AppTests";
import AppLearning from "./pages/App/AppLearning";
import AppProfile from "./pages/App/AppProfile";

// Job Application
import JobApplication from "./pages/JobApplication";
import Internship from "./pages/Internship";
import DailyReport from "./pages/DailyReport";

// Invoice pages
import InvoiceView from "./pages/InvoiceView";
import InvoiceAdmin from "./pages/InvoiceAdmin";
import InvoicePaymentCallback from "./pages/InvoicePaymentCallback";

// Consultation pages
import ConsultationBooking from "./pages/ConsultationBooking";
import SmartTestV2 from "./pages/SmartTestV2/Index";
import SmartTestV2Result from "./pages/SmartTestV2/Result";
import SmartTestV2Admin from "./pages/SmartTestV2/Admin";

import Reserve from "./pages/Reserve";
import LeadRequest from "./pages/LeadRequest";
import FormView from "./pages/FormView";

const queryClient = new QueryClient();

const App = () => {
  // Check if we're on the shortlink subdomain
  const isShortlinkOnly = shouldShowShortlinkOnly();
  
  if (isShortlinkOnly) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeProvider>
            <LanguageProvider>
              <NotificationProvider>
                <AuthProvider>
                  <TooltipProvider>
                    <Toaster />
                    <AnalyticsTracker />
                    <Routes>
                      <Route path="/s/:code" element={<ShortCourseLogin />} />
                      <Route path="/:slug" element={<ShortLinkRedirect />} />
                      <Route path="/" element={<ShortLinkRedirect />} />
                    </Routes>
                  </TooltipProvider>
                </AuthProvider>
              </NotificationProvider>
            </LanguageProvider>
          </ThemeProvider>
        </BrowserRouter>
      </QueryClientProvider>
    );
  }

  // Check if we're on the messenger subdomain
  const isMessengerOnly = shouldShowMessengerOnly();
  
  if (isMessengerOnly) {
    return (
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <ThemeProvider>
            <LanguageProvider>
              <NotificationProvider>
                <AuthProvider>
                  <TooltipProvider>
                    <Toaster />
                    <AnalyticsTracker />
                    <Routes>
                      <Route path="/hub/messenger" element={<MessengerApp />} />
                      <Route path="*" element={<MessengerApp />} />
                    </Routes>
                  </TooltipProvider>
                </AuthProvider>
              </NotificationProvider>
            </LanguageProvider>
          </ThemeProvider>
        </BrowserRouter>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <LanguageProvider>
            <NotificationProvider>
              <AuthProvider>
                <BlackFridayProvider>
                  <TooltipProvider>
                    <Toaster />
                    <AnalyticsTracker />
                    <Routes>
                    {/* Main pages */}
                    <Route path="/" element={<Index />} />
                    <Route path="/start" element={<Start />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route path="/unsubscribe" element={<Unsubscribe />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/magazine" element={<Magazine />} />
                    <Route path="/courses" element={<CourseArchive />} />
                    <Route path="/course" element={<CourseArchive />} />
                    <Route path="/free-courses" element={<FreeCourses />} />
                    <Route path="/paid-courses" element={<PaidCourses />} />
                    <Route path="/support" element={<Support />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/payment-request" element={<PaymentRequest />} />
                    
                    {/* Enrollment pages */}
                    <Route path="/enroll" element={<Enroll />} />
                    <Route path="/enroll/success" element={<EnrollSuccess />} />
                    <Route path="/test-enrollment-success" element={<TestEnrollmentSuccessPage />} />
                    <Route path="/enroll/details" element={<EnrollmentDetails />} />
                    <Route path="/admin-enrollment-details" element={<AdminEnrollmentDetails />} />
                    <Route path="/enroll/admin/enrollment/:id" element={<AdminEnrollmentDetails />} />
                    <Route path="/enroll/pending" element={<EnrollPending />} />
                    <Route path="/enroll/admin" element={<EnrollmentAdmin />} />
                    <Route path="/enroll/admin/social" element={<SocialLayout />}>
                      <Route index element={<SocialDashboard />} />
                      <Route path="inbox" element={<SocialInbox />} />
                      <Route path="accounts" element={<SocialAccounts />} />
                      <Route path="comments" element={<SocialComments />} />
                      <Route path="leads" element={<SocialLeads />} />
                      <Route path="posts" element={<SocialPosts />} />
                      <Route path="planner" element={<SocialPlanner />} />
                      <Route path="analytics" element={<SocialAnalytics />} />
                      <Route path="knowledge" element={<SocialKnowledge />} />
                      <Route path="notifications" element={<SocialNotifications />} />
                      <Route path="settings" element={<SocialSettings />} />
                    </Route>
                    <Route path="/enroll/admin/tests" element={<EnrollAdminTests />} />
                    <Route path="/enroll/admin/boundless-smart-test" element={<BoundlessSmartTestSubmissions />} />
                    <Route path="/test-enrollment/admin/:id" element={<TestEnrollmentAdminDetails />} />
                    <Route path="/enroll/admin/email" element={<EnrollmentEmailAdmin />} />
                    <Route path="/admin/course/create" element={<CourseCreate />} />
                    <Route path="/admin/course/edit/:courseId" element={<CourseEdit />} />
                    <Route path="/admin/assignments" element={<AssignmentsList />} />
                   <Route path="/admin/assignments/:id" element={<AssignmentEditor />} />
                   <Route path="/admin/assignments/:id/submissions" element={<AssignmentSubmissions />} />
                   <Route path="/admin/support-activations" element={<SupportActivations />} />
                   <Route path="/enroll/admin/telegram-users" element={<TelegramUsers />} />
                   <Route path="/enroll/admin/calls/:callId" element={<CallDetail />} />
                    <Route path="/enroll/admin/course/:courseId" element={<CourseManagement />} />
                    <Route path="/enroll/admin/course/:courseId/lessons" element={<CourseContentManagement />} />
                    <Route path="/enroll/reject" element={<EnrollReject />} />
                    
                    {/* Smart Test routes */}
                    <Route path="/smart-test" element={<SmartTest />} />
                    <Route path="/smart-test/results" element={<SmartTestResults />} />

                    {/* Smart Test V2 (boundless_smart_test_v2) — fully separate from V1 */}
                    <Route path="/smart-test-v2" element={<SmartTestV2 />} />
                    <Route path="/smart-test-v2/result/:id" element={<SmartTestV2Result />} />
                    <Route path="/enroll/admin/challenges" element={<ChallengesAdmin />} />
                    <Route path="/enroll/admin/challenges/:id" element={<ChallengeBuilder />} />
                    <Route path="/challenges" element={<ChallengesHome />} />
                    <Route path="/challenges/:slug" element={<ChallengePage />} />
                    <Route path="/enroll/admin/smart-test-v2" element={<SmartTestV2Admin />} />

                    
                    {/* User Management routes */}
                    <Route path="/enroll/admin/users" element={<UsersOverview />} />
                    <Route path="/enroll/admin/users/:userId" element={<UserDetail />} />
                    <Route path="/user/detail/:userId" element={<UserDetail />} />
                    <Route path="/user-detail/:userId" element={<UserDetail />} />
                    
                    {/* SSO Access routes */}
                    <Route path="/s/:code" element={<ShortCourseLogin />} />
                    <Route path="/sso-access" element={<SSOAccess />} />
                    <Route path="/sso-login" element={<SSOLogin />} />
                    
                    {/* Course Access */}
                    <Route path="/course-access" element={<CourseAccess />} />

                    <Route path="/blackfriday" element={<BlackFridayLanding />} />
                    <Route path="/yalda" element={<YaldaLanding />} />
                    {/* Course landing pages */}
                    <Route path="/courses/metaverse" element={<MetaverseLanding />} />
                    <Route path="/courses/instagram" element={<InstagramLanding />} />
                    <Route path="/courses/instagram-essentials" element={<InstagramEssentialsLanding />} />
                    <Route path="/courses/boundless" element={<BoundlessCCLanding />} />
                    <Route path="/courses/free-course" element={
                      <FreeCourseLanding 
                        title="Free Course"
                        englishTitle="Free Course"
                        description="Start your learning journey with our free course"
                        benefitOne="Basic concepts"
                        benefitTwo="Practical exercises"
                        iconType="book"
                        iframeUrl="https://example.com/course-iframe"
                      />
                    } />
                    <Route path="/courses/smart-pack" element={<SmartPackLanding />} />
                    <Route path="/courses/servit" element={<ServitLanding />} />

                    {/* Course access pages */}
                    <Route path="/course/free-start" element={<FreeCourseStart />} />
                    <Route path="/course/free-view" element={<FreeCourseView />} />
                    <Route path="/course/paid-start" element={<PaidCourseStart />} />
                    <Route path="/course/paid-view" element={<PaidCourseView />} />
                    <Route path="/course/metaverse-free" element={<MetaverseFreePage />} />
                    <Route path="/course/change" element={<ChangeCoursePage />} />
                    <Route path="/taghir" element={<ChangeCoursePage />} />
                    <Route path="/course/american-business" element={<AmericanBusinessPage />} />
                    <Route path="/course/boundless-taste" element={<BoundlessTastePage />} />
                    <Route path="/course/passive-income" element={<PassiveIncomePage />} />
                    <Route path="/course/smart-life" element={<SmartLifePage />} />
                    <Route path="/course/crisis-project" element={<CrisisProjectPage />} />
                    <Route path="/crisis" element={<CrisisProjectPage />} />
                    <Route path="/crisis/slides" element={<CrisisSlidesPage />} />
                    <Route path="/daramad" element={<PassiveIncomePage />} />
                    <Route path="/rescue" element={<RescueProjectLanding />} />
                    <Route path="/courses/iran" element={<IranLanding />} />
                    <Route path="/iran" element={<IranLanding />} />
                   <Route path="/iran/cc" element={<IranCCLanding />} />
                   <Route path="/courses/iran/cc" element={<IranCCLanding />} />
                   <Route path="/boundless/cc" element={<BoundlessLanding />} />
                   <Route path="/courses/boundless/cc" element={<BoundlessLanding />} />
                    <Route path="/ir-class" element={<IRClassLanding />} />
                    <Route path="/courses/ir-class" element={<IRClassLanding />} />

                    {/* Course access control */}
                    <Route path="/course/access/taghir" element={<TaghirAccess />} />
                    <Route path="/course/access/boundless-taste" element={<BoundlessTasteAccess />} />
                    <Route path="/course/access/american-business" element={<AmericanBusinessAccess />} />
                    <Route path="/course/access/passive-income" element={<PassiveIncomeAccess />} />

                    {/* Dashboard */}
                    <Route path="/dashboard" element={<UserDashboard />} />

                    {/* Hub pages */}
                    <Route path="/hub/*" element={<BorderlessHub />} />
                    <Route path="/hub/chat" element={<BorderlessHubChat />} />
                    <Route path="/hub/messenger" element={<MessengerApp />} />
                    <Route path="/hub/messenger/pending" element={<MessengerPending />} />
                    <Route path="/hub/admin" element={<BorderlessHubAdmin />} />
                    <Route path="/hub/support" element={<BorderlessHubSupportDashboard />} />
                    <Route path="/hub/messenger-admin" element={<BorderlessHubMessengerAdmin />} />
                    <Route path="/messenger-pending" element={<MessengerPending />} />
                    <Route path="/profile" element={<MessengerProfile />} />

                    {/* Assessment */}
                    <Route path="/assessment" element={<AssessmentCenter />} />
                    <Route path="/assessment/boundless-smart-test" element={<BoundlessSmartTest />} />
                    <Route path="/assessment/:slug" element={<TestLanding />} />
                    <Route path="/tests" element={<Tests />} />
                    <Route path="/access" element={<TestAccess />} />
                    <Route path="/test-result" element={<TestResult />} />

                    {/* Other pages */}
                    <Route path="/instructor" element={<InstructorProfile />} />
                    <Route path="/reza-rafiei" element={<RezaRafiei />} />
                    <Route path="/ai-assistant" element={<AIAssistant />} />
                    <Route path="/solidarity" element={<SolidarityLanding />} />
                    <Route path="/telegram" element={<TelegramRedirect />} />

                    {/* English routes */}
                    <Route path="/en" element={<EnIndex />} />
                    <Route path="/en/free-courses" element={<EnFreeCourses />} />
                    <Route path="/en/paid-courses" element={<EnPaidCourses />} />
                    <Route path="/en/courses" element={<EnCourseArchive />} />
                    <Route path="/en/assessment" element={<EnAssessmentCenter />} />

                    {/* User Hub Route */}
                    <Route path="/user-hub" element={<UserHub />} />

                    {/* Bio Links Route */}
                    <Route path="/bio" element={<BioLinks />} />

                    {/* Boundless Deposit */}
                    <Route path="/boundless-deposit" element={<BoundlessDeposit />} />

                     {/* App View Routes */}
                     <Route path="/app/dashboard" element={<AppDashboard />} />
                     <Route path="/app/my-courses" element={<AppMyCourses />} />
                     <Route path="/app/course/:slug" element={<AppCourseDetail />} />
                     <Route path="/app/course/:courseSlug/lesson/:lessonNumber" element={<AppLessonView />} />
                     <Route path="/app/lesson/:lessonNumber" element={<AppLessonView />} />
                     <Route path="/app/tests" element={<AppTests />} />
                     <Route path="/app/learning" element={<AppLearning />} />
                     <Route path="/app/profile" element={<AppProfile />} />
                     <Route path="/app/challenges" element={<ChallengesHome />} />
                     <Route path="/app/challenges/:slug" element={<ChallengePage />} />

                     {/* Webinar Routes */}
        <Route path="/enroll/admin/webinar" element={<WebinarAdmin />} />
        <Route path="/enroll/admin/webinar/:webinarId/edit" element={<WebinarEdit />} />
        <Route path="/enroll/admin/webinar/:webinarId/followups" element={<WebinarFollowups />} />
        <Route path="/enroll/admin/webinar/:webinarId/analytics" element={<WebinarAnalytics />} />
        <Route path="/webinar/:slug" element={<WebinarRegistration />} />
        <Route path="/webinar/:slug/login" element={<WebinarLogin />} />
        <Route path="/webinar/:slug/live" element={<WebinarWatch />} />
        <Route path="/webinar/:slug/host" element={<WebinarHostPanel />} />

                     {/* Job Application Route */}
        <Route path="/job" element={<JobApplication />} />
        <Route path="/internship" element={<Internship />} />
                    <Route path="/report" element={<DailyReport />} />

                    {/* Invoice Routes */}
                    <Route path="/invoice/:invoiceId" element={<InvoiceView />} />
                    <Route path="/invoice/:invoiceId/callback" element={<InvoicePaymentCallback />} />
                    <Route path="/enroll/admin/invoice/:invoiceId" element={<InvoiceAdmin />} />

                    {/* Consultation Routes */}
                    <Route path="/consultations" element={<ConsultationBooking />} />
                    <Route path="/reserve" element={<Reserve />} />

                    {/* Lead Request Route */}
                    <Route path="/request" element={<LeadRequest />} />

                    {/* Public Form Route */}
                    <Route path="/f/:slug" element={<FormView />} />
                    <Route path="/form/:slug" element={<FormView />} />

                    {/* 404 fallback */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </TooltipProvider>
              </BlackFridayProvider>
              </AuthProvider>
            </NotificationProvider>
          </LanguageProvider>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

export default App;
