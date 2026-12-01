<?php
declare( strict_types=1 );

namespace Lipe\Lib\Cron;

/**
 * @author Mat Lipe
 * @since  May 2024
 *
 */
class RunnerTest extends \WP_UnitTestCase {
	public function testRun(): void {
		$mock = new class() implements Cron {
			public function get_name(): string {
				return 'runner-test';
			}


			public function get_recurrence(): string|\BackedEnum {
				return 'daily';
			}


			public function run(): void {
				update_option( 'runner-test', time() );
			}
		};

		Runner::factory( $mock )->init();
		$this->assertNotEmpty( wp_get_schedule( 'runner-test' ) );
		_set_cron_array( [] );
		$this->assertFalse( wp_get_schedule( 'runner-test' ) );

		$runner = Runner::factory( $mock );
		call_private_method( $runner, 'schedule_task' );
		$this->assertNotEmpty( wp_get_schedule( 'runner-test' ) );
		$this->assertEquals( date( 'd/m/y' ), date( 'd/m/y', wp_next_scheduled( 'runner-test' ) ) );
		wp_cron_run_all();

		$this->assertEquals( date( 'd/m/y' ), date( 'd/m/y', get_option( 'runner-test' ) ) );

		$this->assertEquals( date( 'd/m/y' ), date( 'd/m/y', $runner->get_last_run() ) );

		$this->assertEquals( date( 'd/m/y', \strtotime( '+1 day' ) ), date( 'd/m/y', wp_next_scheduled( 'runner-test' ) ) );
		$this->assertEquals( date( 'd/m/y', \strtotime( '+1 day' ) ), date( 'd/m/y', $runner->get_next_run() ) );
	}


	public function test_unschedule_task_removes_scheduled_event(): void {
		$runner = Runner::factory( self::get_cron( 'runner-unschedule' ) );
		$runner->init();
		self::assertIsInt( $runner->get_next_run(), 'Event should be scheduled before unscheduling' );

		$result = $runner->unschedule_task();

		$this->assertSame( 1, $result, 'One event should be unscheduled' );
		$this->assertFalse( $runner->get_next_run(), 'Event should no longer be scheduled' );
	}


	public function test_unschedule_task_not_scheduled(): void {
		$runner = Runner::factory( self::get_cron( 'runner-never-scheduled' ) );

		$result = $runner->unschedule_task();

		$this->assertSame( 0, $result );
	}


	public function test_unschedule_task_keeps_other_tasks(): void {
		$runner = Runner::factory( self::get_cron( 'runner-unschedule' ) );
		$runner->init();
		$other = Runner::factory( self::get_cron( 'runner-other' ) );
		$other->init();

		$runner->unschedule_task();

		$this->assertFalse( $runner->get_next_run(), 'Unscheduled task should be removed' );
		self::assertIsInt( $other->get_next_run(), 'Other task should remain scheduled' );
	}


	public function test_unschedule_task_failure_returns_wp_error(): void {
		$runner = Runner::factory( self::get_cron( 'runner-unschedule' ) );
		$runner->init();
		add_filter( 'pre_clear_scheduled_hook', fn() => false );

		$result = $runner->unschedule_task();

		$this->assertWPError( $result );
	}


	private static function get_cron( string $name ): Cron {
		return new readonly class( $name ) implements Cron {
			public function __construct(
				private string $name,
			) {
			}


			public function get_name(): string {
				return $this->name;
			}


			public function get_recurrence(): string {
				return 'daily';
			}


			public function run(): void {
			}
		};
	}
}
