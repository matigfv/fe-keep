import { createFileRoute, useRouter } from "@tanstack/react-router";
import { onBoardingGuard } from "../auth/onBoardingGuard";
import { Alert, Card, Col, Row, Steps, Typography } from "antd";
import { authClient } from "../auth/authClient";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { finishOnboarding, type OnboardingForm } from "../api/onboarding/onboardinApi";
import IntroOnboarding from "../components/onboarding/IntroOnboarding";
import WelcomeOnboarding from "../components/onboarding/WelcomeOnboarding";
import WorkspaceOnboarding from "../components/onboarding/WorkspaceOnboarding";
import { CURRENT_USER_QUERY_KEY } from "../hooks/useCurrentUser";
import { USER_WORKSPACES_QUERY_KEY } from "../hooks/useWorkspaces";
import { USER_DEFAULTS_QUERY_KEY } from "../hooks/useSettings";
const { Title, Text } = Typography;

export const Route = createFileRoute("/onboarding")({
  beforeLoad: onBoardingGuard,
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<Partial<OnboardingForm>>({});
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  const handleNext = (values: Partial<OnboardingForm>) => {
    setDirection("forward");
    setFormData((prev) => ({ ...prev, ...values }));
    setCurrentStep((prev) => prev + 1);
  };

  const handlePrev = () => {
    setDirection("back");
    setCurrentStep((prev) => prev - 1);
  };

  const finishMutation = useMutation({
    mutationFn: (form: OnboardingForm) => finishOnboarding(form),
    onSuccess: async () => {
      try {
        await authClient.refresh();
      } catch {
        console.error("Error refreshing token after onboarding");
      }
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: USER_WORKSPACES_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: [USER_DEFAULTS_QUERY_KEY] });
      router.invalidate();
      router.navigate({ to: "/", replace: true });
    },
  });

  const steps = [
    {
      title: t("onboarding.steps.introTitle"),
      content: <IntroOnboarding onNext={() => handleNext({})} />,
    },
    {
      title: t("onboarding.steps.workspaceTitle"),
      content: (
        <WorkspaceOnboarding initialValues={formData} onNext={handleNext} onPrev={handlePrev} />
      ),
    },
    {
      title: t("onboarding.steps.welcomeStepTitle"),
      content: (
        <WelcomeOnboarding
          initialValues={formData}
          isLoading={finishMutation.isPending}
          onPrev={handlePrev}
          onFinish={(values: Pick<OnboardingForm, "filesToAdd">) => {
            const finalData: OnboardingForm = {
              workspacesToAdd: formData.workspacesToAdd ?? [],
              existingDefaultWorkspaceId: formData.existingDefaultWorkspaceId,
              filesToAdd: values.filesToAdd,
            };
            setFormData(finalData);
            finishMutation.mutate(finalData);
          }}
        />
      ),
    },
  ];
  return (
    <Row justify="center">
      <Col xs={24} sm={20} md={16} lg={12}>
        <Card
          style={{
            margin: 20,
            paddingInline: 20,
            maxWidth: 900,
            animation: "onboarding-card-in 0.35s cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        >
          {currentStep > 0 && (
            <div style={{ textAlign: "center", marginBottom: 30 }}>
              <Title level={2} style={{ margin: 0 }}>
                {t("onboarding.welcomeTitle")}
              </Title>
              <Text type="secondary">{t("onboarding.welcomeIntro")}</Text>
            </div>
          )}

          <Steps
            current={currentStep}
            items={steps.map((s) => ({ title: s.title }))}
            responsive={false}
            titlePlacement="vertical"
            style={{ marginBottom: 40 }}
            size="small"
          />

          {steps.map((step, index) => (
            <div
              key={index}
              hidden={index !== currentStep}
              className={
                index !== currentStep ? undefined : direction === "forward" ? "step-enter-right" : "step-enter-left"
              }
            >
              {step.content}
            </div>
          ))}

          {finishMutation.isError && (
            <Alert
              type="error"
              showIcon
              title={t("onboarding.welcomeStep.error")}
              style={{ marginTop: 16 }}
            />
          )}
        </Card>
      </Col>
    </Row>
  );
}
