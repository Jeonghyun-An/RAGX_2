import { Repository } from 'typeorm';
import { UserEntity } from '../domain/user.entity';

export class UserRepository extends Repository<UserEntity> {}
