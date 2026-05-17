import React, { useMemo, useState } from 'react';
import {
  MainButton,
  MainCheckbox,
  MainInput,
  MainProgressBar,
  MainTabs,
  MainTabsList,
  MainTabsTrigger,
} from './components/design-kit';

type QuizData = {
  firstName: string;
  age: string;
  audience: string;
  city: string;
  goal: string;
  timeline: string;
  email: string;
  phone: string;
  agreeToContact: boolean;
};

const TOTAL_STEPS = 3;

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '720px',
  background: 'var(--mapped-surface-background)',
  borderRadius: 'var(--size-radius-xl)',
  border: '1px solid var(--mapped-border-subtle)',
  padding: 'var(--size-gap-24)',
  boxShadow: '0 20px 60px var(--brand-neutral-o17-10)',
};

const sectionStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--size-gap-24)',
};

const fieldsStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 'var(--size-gap-16)',
};

const fieldLabelStyle: React.CSSProperties = {
  margin: 0,
  color: 'var(--mapped-text-secondary)',
  fontFamily: 'var(--font-family-secondary)',
  fontSize: 'var(--typo-text-m-regular-size)',
  fontWeight: 'var(--typo-text-m-regular-weight)',
  lineHeight: 'var(--typo-text-m-regular-line)',
  letterSpacing: 'var(--typo-text-m-regular-track)',
};

function App() {
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState<QuizData>({
    firstName: '',
    age: '',
    audience: 'For myself',
    city: '',
    goal: '',
    timeline: 'Within the next month',
    email: '',
    phone: '',
    agreeToContact: false,
  });

  const progress = useMemo(() => (step / TOTAL_STEPS) * 100, [step]);

  const updateField = <K extends keyof QuizData>(key: K, value: QuizData[K]) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const stepIsValid = useMemo(() => {
    if (step === 1) {
      return formData.firstName.trim() !== '' && formData.age.trim() !== '';
    }

    if (step === 2) {
      return formData.city.trim() !== '' && formData.goal.trim() !== '';
    }

    return (
      formData.email.trim() !== '' &&
      formData.phone.trim() !== '' &&
      formData.agreeToContact
    );
  }, [formData, step]);

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep((current) => current + 1);
      return;
    }

    setIsSubmitted(true);
  };

  const handleSkipFirstStep = () => {
    setStep(2);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((current) => current - 1);
    }
  };

  const stepTitle = isSubmitted
    ? 'Thank you, your form is ready'
    : ["Let's get acquainted", 'Refine your request', 'Leave your contact details'][step - 1];

  const stepDescription = isSubmitted
    ? 'We saved your answers and can use them as a base for the next flow or a full form.'
    : [
        'The first screen gathers basic context and helps personalize the journey.',
        'The second step captures your city, goal, and preferred timeline.',
        'The final screen is for contact details and consent confirmation.',
      ][step - 1];

  return (
    <div
      data-name="QuizPage @fill:mapped-surface-background"
      style={{
        minHeight: '100vh',
        background:
          'linear-gradient(180deg, var(--mapped-surface-background) 0%, var(--mapped-surface-green) 100%)',
        padding: 'var(--size-gap-16)',
      }}
    >
      <div
        data-name="QuizViewport"
        style={{
          maxWidth: '960px',
          margin: '0 auto',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div data-name="QuizCard @fill:mapped-surface-background @stroke:mapped-border-subtle" style={cardStyle}>
          <div style={sectionStyle}>
            <div data-name="QuizHeader" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--size-gap-12)' }}>
              <div
                data-name="QuizMeta"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 'var(--size-gap-16)',
                  flexWrap: 'wrap',
                }}
              >
                <p
                  style={{
                    margin: 0,
                    color: 'var(--mapped-text-success)',
                    fontFamily: 'var(--typo-auxiliary-sm-semibold-family)',
                    fontSize: 'var(--typo-auxiliary-sm-semibold-size)',
                    fontWeight: 'var(--typo-auxiliary-sm-semibold-weight)',
                    lineHeight: 'var(--typo-auxiliary-sm-semibold-line)',
                    letterSpacing: 'var(--typo-auxiliary-sm-semibold-track)',
                    textTransform: 'uppercase',
                  }}
                >
                  {isSubmitted ? 'Done' : `Step ${step} of ${TOTAL_STEPS}`}
                </p>

                {!isSubmitted && (
                  <span
                    style={{
                      padding: 'var(--size-gap-8) var(--size-gap-12)',
                      borderRadius: 'var(--size-radius-full)',
                      background: 'var(--mapped-surface-background)',
                      color: 'var(--mapped-text-tertiary)',
                      fontFamily: 'var(--typo-auxiliary-sm-regular-family)',
                      fontSize: 'var(--typo-auxiliary-sm-regular-size)',
                      fontWeight: 'var(--typo-auxiliary-sm-regular-weight)',
                      lineHeight: 'var(--typo-auxiliary-sm-regular-line)',
                      letterSpacing: 'var(--typo-auxiliary-sm-regular-track)',
                    }}
                  >
                    Mini quiz
                  </span>
                )}
              </div>

              {!isSubmitted && <MainProgressBar percentage={progress} />}

              <div data-name="QuizTitleBlock" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--size-gap-8)' }}>
                <h1
                  style={{
                    margin: 0,
                    color: 'var(--mapped-text-primary)',
                    fontFamily: 'var(--typo-header-h3-family)',
                    fontSize: 'var(--typo-header-h3-size)',
                    fontWeight: 'var(--typo-header-h3-weight)',
                    lineHeight: 'var(--typo-header-h3-line)',
                    letterSpacing: 'var(--typo-header-h3-track)',
                  }}
                >
                  {stepTitle}
                </h1>

                <p
                  style={{
                    margin: 0,
                    color: 'var(--mapped-text-secondary)',
                    fontFamily: 'var(--typo-text-m-regular-family)',
                    fontSize: 'var(--typo-text-m-regular-size)',
                    fontWeight: 'var(--typo-text-m-regular-weight)',
                    lineHeight: 'var(--typo-text-m-regular-line)',
                    letterSpacing: 'var(--typo-text-m-regular-track)',
                  }}
                >
                  {stepDescription}
                </p>
              </div>
            </div>

            {!isSubmitted && (
              <>
                {step === 1 && (
                  <div data-name="QuizStep1Fields" style={fieldsStyle}>
                    <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">
                      <MainInput
                        inputId="quiz-first-name"
                        label="First name"
                        placeholder="For example, Anna"
                        obligatory
                        value={formData.firstName}
                        onChange={(value) => updateField('firstName', value)}
                      />
                    </div>

                    <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">
                      <MainInput
                        inputId="quiz-age"
                        label="Age"
                        placeholder="For example, 32"
                        obligatory
                        value={formData.age}
                        onChange={(value) => updateField('age', value)}
                      />
                    </div>

                    <div data-name="MainTabs @fill:mapped-surface-card @text:mapped-text-secondary" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--size-gap-8)' }}>
                      <p style={fieldLabelStyle}>
                        Audience
                      </p>
                      <MainTabs
                        value={formData.audience}
                        onValueChange={(value) => updateField('audience', value)}
                      >
                        <MainTabsList>
                          <MainTabsTrigger value="For myself">For myself</MainTabsTrigger>
                          <MainTabsTrigger value="For my child">For my child</MainTabsTrigger>
                        </MainTabsList>
                      </MainTabs>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div data-name="QuizStep2Fields" style={fieldsStyle}>
                    <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">
                      <MainInput
                        inputId="quiz-city"
                        label="Your city"
                        placeholder="For example, Tel Aviv"
                        obligatory
                        value={formData.city}
                        onChange={(value) => updateField('city', value)}
                      />
                    </div>

                    <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">
                      <MainInput
                        inputId="quiz-goal"
                        label="Goal"
                        placeholder="Describe it briefly"
                        obligatory
                        value={formData.goal}
                        onChange={(value) => updateField('goal', value)}
                      />
                    </div>

                    <div data-name="MainTabs @fill:mapped-surface-card @text:mapped-text-secondary" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--size-gap-8)' }}>
                      <p style={fieldLabelStyle}>
                        Timeline
                      </p>
                      <MainTabs
                        value={formData.timeline}
                        onValueChange={(value) => updateField('timeline', value)}
                      >
                        <MainTabsList>
                          <MainTabsTrigger value="Within the next month">
                            Within the next month
                          </MainTabsTrigger>
                          <MainTabsTrigger value="Just exploring">Just exploring</MainTabsTrigger>
                        </MainTabsList>
                      </MainTabs>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div data-name="QuizStep3Fields" style={fieldsStyle}>
                    <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">
                      <MainInput
                        inputId="quiz-email"
                        label="E-mail"
                        type="email"
                        placeholder="name@example.com"
                        obligatory
                        value={formData.email}
                        onChange={(value) => updateField('email', value)}
                      />
                    </div>

                    <div data-name="MainInput @fill:mapped-surface-background @stroke:mapped-border-default @text:mapped-text-secondary">
                      <MainInput
                        inputId="quiz-phone"
                        label="Phone"
                        type="tel"
                        placeholder="For example, +972 50 000 00 00"
                        obligatory
                        value={formData.phone}
                        onChange={(value) => updateField('phone', value)}
                      />
                    </div>

                    <div
                      data-name="MainCheckboxContainer @fill:mapped-surface-background @stroke:mapped-border-subtle"
                      style={{
                        padding: 'var(--size-gap-16)',
                        background: 'var(--mapped-surface-background)',
                        borderRadius: 'var(--size-radius-l)',
                        border: '1px solid var(--mapped-border-subtle)',
                      }}
                    >
                      <MainCheckbox
                        checkboxId="quiz-agree"
                        label="I agree to be contacted based on the quiz results"
                        checked={formData.agreeToContact}
                        onChange={(value) => updateField('agreeToContact', value)}
                      />
                    </div>
                  </div>
                )}

                <div data-name="QuizActions" className="quiz-actions">
                  <div data-name="MainButton @fill:mapped-surface-primary @text:mapped-text-on-primary">
                    <MainButton
                      text={step === TOTAL_STEPS ? 'Send request' : 'Continue'}
                      style="solid"
                      color="primary"
                      className="w-full"
                      disabled={!stepIsValid}
                      onClick={handleNext}
                    />
                  </div>

                  {step === 1 ? (
                    <div data-name="MainButton @fill:mapped-surface-background @text:mapped-text-secondary">
                      <MainButton
                        text="Skip"
                        style="ghost"
                        color="neutral-dark"
                        className="w-full"
                        onClick={handleSkipFirstStep}
                      />
                    </div>
                  ) : (
                    <div data-name="MainButton @fill:mapped-surface-background @stroke:mapped-text-primary @text:mapped-text-primary">
                      <MainButton
                        text="Back"
                        style="outline"
                        color="neutral-dark"
                        className="w-full"
                        onClick={handleBack}
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {isSubmitted && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: 'var(--size-gap-16)',
                }}
              >
                {[
                  ['Name', formData.firstName || 'Not provided'],
                  ['Age', formData.age || 'Not provided'],
                  ['Focus', formData.goal || 'Not provided'],
                  ['Contact', formData.phone || formData.email || 'Not provided'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    style={{
                      padding: 'var(--size-gap-16)',
                      borderRadius: 'var(--size-radius-l)',
                      background: 'var(--mapped-surface-background)',
                      border: '1px solid var(--mapped-border-subtle)',
                    }}
                  >
                    <p
                      style={{
                        margin: '0 0 var(--size-gap-6) 0',
                        color: 'var(--mapped-text-tertiary)',
                        fontFamily: 'var(--typo-auxiliary-sm-regular-family)',
                        fontSize: 'var(--typo-auxiliary-sm-regular-size)',
                        fontWeight: 'var(--typo-auxiliary-sm-regular-weight)',
                        lineHeight: 'var(--typo-auxiliary-sm-regular-line)',
                        letterSpacing: 'var(--typo-auxiliary-sm-regular-track)',
                      }}
                    >
                      {label}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        color: 'var(--mapped-text-primary)',
                        fontFamily: 'var(--typo-text-m-medium-family)',
                        fontSize: 'var(--typo-text-m-medium-size)',
                        fontWeight: 'var(--typo-text-m-medium-weight)',
                        lineHeight: 'var(--typo-text-m-medium-line)',
                        letterSpacing: 'var(--typo-text-m-medium-track)',
                      }}
                    >
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
