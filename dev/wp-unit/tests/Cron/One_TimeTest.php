<?php
declare( strict_types=1 );

namespace Lipe\Lib\Cron;

/**
 * @author Mat Lipe
 * @since  November 2025
 *
 */
class One_TimeTest extends \WP_UnitTestCase {
	private const int TIMESTAMP = 2000000000;


	public function test_schedule(): void {
		$mock = new class() implements SingleCron {
			public function get_name(): string {
				return 'one-time-test';
			}


			public function run( mixed $data ): void {
				update_option( 'one-time-test-data', $data );
			}
		};

		$one_time = One_Time::factory( $mock );
		$one_time->init();

		$test_data = [ 'key' => 'value', 'timestamp' => time() ];
		$timestamp = \strtotime( '+1 hour' );

		$this->assertFalse( $one_time->get_next_run( $test_data ) );

		$result = $one_time->schedule( $test_data, $timestamp );
		$this->assertTrue( $result );

		$next_run = $one_time->get_next_run( $test_data );
		$this->assertNotFalse( $next_run );
		$this->assertEquals( $timestamp, $next_run );

		\wp_cron_run_all();

		$this->assertFalse( get_option( 'one-time-test-data' ) );
		$this->assertFalse( $one_time->get_last_run() );

		wp_cron_run_event( 'one-time-test' );
		self::assertEqualsWithDelta( time(), $one_time->get_last_run(), 5 );
		$this->assertFalse( $one_time->get_next_run( $test_data ) );

		$data = get_option( 'one-time-test-data' );
		$this->assertSame( 'value', $data['key'] );
		self::assertIsInt( $data['timestamp'] );
		$this->assertThat( $data['timestamp'],
			$this->logicalAnd(
				$this->greaterThan( \time() - 2 ),
				$this->lessThan( \time() + 2 )
			)
		);
	}


	public function test_default_schedule(): void {
		$mock = new class() implements SingleCron {
			public function get_name(): string {
				return 'one-time-immediate';
			}


			public function run( mixed $data ): void {
				update_option( 'one-time-immediate-data', $data );
			}
		};

		One_Time::factory( $mock )->init();

		$test_data = 'immediate-test';
		$one_time = One_Time::factory( $mock );

		$result = $one_time->schedule( $test_data );
		$this->assertTrue( $result );

		$next_run = $one_time->get_next_run( $test_data );
		$this->assertNotFalse( $next_run );

		$this->assertThat(
			$next_run,
			$this->logicalAnd(
				$this->lessThan( \time() ),
				$this->greaterThan( \time() - 2 )
			)
		);

		\wp_cron_run_all();

		$this->assertEquals( $test_data, get_option( 'one-time-immediate-data' ) );
		$this->assertFalse( $one_time->get_next_run( $test_data ) );
	}


	public function test_get_last_run_read_from_database(): void {
		$one_time = One_Time::factory( self::get_cron() );
		update_option( 'one-time-unschedule/last-run', self::TIMESTAMP );
		wp_cache_flush();

		$last_run = $one_time->get_last_run();

		$this->assertSame( self::TIMESTAMP, $last_run );
	}


	public function test_unschedule_removes_matching_event(): void {
		$one_time = One_Time::factory( self::get_cron() );
		$one_time->schedule( [ 'id' => 5 ], self::TIMESTAMP );
		$this->assertSame( self::TIMESTAMP, $one_time->get_next_run( [ 'id' => 5 ] ), 'Event should be scheduled before unscheduling' );

		$result = $one_time->unschedule( [ 'id' => 5 ] );

		$this->assertSame( 1, $result, 'One event should be unscheduled' );
		$this->assertFalse( $one_time->get_next_run( [ 'id' => 5 ] ), 'Event should no longer be scheduled' );
	}


	public function test_unschedule_keeps_events_with_other_data(): void {
		$one_time = One_Time::factory( self::get_cron() );
		$one_time->schedule( [ 'id' => 5 ], self::TIMESTAMP );
		$one_time->schedule( [ 'id' => 6 ], self::TIMESTAMP );

		$one_time->unschedule( [ 'id' => 5 ] );

		$this->assertFalse( $one_time->get_next_run( [ 'id' => 5 ] ), 'Matching event should be removed' );
		$this->assertSame( self::TIMESTAMP, $one_time->get_next_run( [ 'id' => 6 ] ), 'Event with other data should remain' );
	}


	public function test_unschedule_removes_every_timestamp(): void {
		$one_time = One_Time::factory( self::get_cron() );
		$one_time->schedule( 'repeat', self::TIMESTAMP );
		$one_time->schedule( 'repeat', self::TIMESTAMP + HOUR_IN_SECONDS );

		$result = $one_time->unschedule( 'repeat' );

		$this->assertSame( 2, $result, 'Both events should be unscheduled' );
		$this->assertFalse( $one_time->get_next_run( 'repeat' ), 'No event should remain' );
	}


	public function test_unschedule_not_scheduled(): void {
		$one_time = One_Time::factory( self::get_cron() );

		$result = $one_time->unschedule( 'never-scheduled' );

		$this->assertSame( 0, $result );
	}


	public function test_unschedule_failure_returns_wp_error(): void {
		$one_time = One_Time::factory( self::get_cron() );
		$one_time->schedule( 'fails', self::TIMESTAMP );
		add_filter( 'pre_clear_scheduled_hook', fn() => false );

		$result = $one_time->unschedule( 'fails' );

		$this->assertWPError( $result );
	}


	private static function get_cron(): SingleCron {
		return new class() implements SingleCron {
			public function get_name(): string {
				return 'one-time-unschedule';
			}


			public function run( mixed $data ): void {
			}
		};
	}
}
