// شرح مختصر: مهام مجدولة للتراخيص والاشتراكات والتذكيرات.
// server/src/scheduler/scheduler.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SubscriptionService } from '../subscription/subscription.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(private subscriptionService: SubscriptionService) {}

  // ✅ كل يوم الساعة 00:00 - المهام اليومية (التراخيص)
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleDailyLicenseTasks() {
    this.logger.log('🔄 Starting daily license maintenance...');

    try {
      const expiredResult = await this.subscriptionService.autoExpireLicenses();
      const expiredCount = expiredResult?.count || 0;
      this.logger.log(`✅ ${expiredCount} expired licenses deactivated`);

      const expiringLicenses =
        await this.subscriptionService.checkExpiringLicenses();
      const expiringCount = expiringLicenses?.length || 0;
      this.logger.log(
        `📧 ${expiringCount} expiring license notifications sent`,
      );
      this.logger.log('✅ Daily license maintenance completed');
    } catch (error) {
      this.logger.error('❌ Error running daily license maintenance:', error);
    }
  }

  // ✅ تشغيل يدوي للاشتراكات المنتهية
  async handleDailySubscriptionTasks() {
    this.logger.log('🔄 Starting daily subscription tasks...');

    try {
      const expired =
        await this.subscriptionService.processExpiredSubscriptions();
      this.logger.log(
        `⚠️ ${expired.length} subscriptions expired and downgraded to Free`,
      );

      this.logger.log('✅ Daily subscription tasks completed');
    } catch (error) {
      this.logger.error('❌ Error running daily subscription tasks:', error);
    }
  }

  // ✅ كل يوم الساعة 09:00 - إرسال تذكيرات انتهاء الاشتراك
  @Cron('0 9 * * *')
  async handleExpirationReminders() {
    this.logger.log('📧 Sending expiration reminders...');
    try {
      const result = await this.subscriptionService.sendExpirationReminders();
      this.logger.log(`✅ ${result.sent} expiration reminders sent`);
    } catch (error) {
      this.logger.error(
        `❌ Failed to send expiration reminders: ${error.message}`,
      );
    }
  }

  // ✅ كل ساعة
  @Cron(CronExpression.EVERY_HOUR)
  async handleHourlyTasks() {
    this.logger.debug('🔄 Running hourly tasks...');

    try {
      const expiredResult = await this.subscriptionService.autoExpireLicenses();
      if (expiredResult?.count > 0) {
        this.logger.log(
          `✅ ${expiredResult.count} expired licenses deactivated (hourly check)`,
        );
      }
    } catch (error) {
      this.logger.error('❌ Error running hourly tasks:', error);
    }
  }

  // ✅ كل 5 دقائق
  @Cron('*/5 * * * *')
  async handleFiveMinutesTasks() {
    this.logger.debug('🔄 Running 5-minute tasks...');
    try {
      const expired =
        await this.subscriptionService.processExpiredSubscriptions();
      if (expired.length > 0) {
        this.logger.log(
          `⚠️ ${expired.length} subscriptions expired and downgraded to Free`,
        );
      }
    } catch (error) {
      this.logger.error('❌ Failed to process expired subscriptions:', error);
    }
  }
}
