import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/prisma/prisma.service';
import * as bcrypt from 'bcrypt'
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';


@Injectable()
export class AuthService {
    constructor(
        private jwtService : JwtService,
        private prisma: PrismaService,
    ){}

    async signup(dto : RegisterDto){
        const userExists = await this.prisma.user.findUnique({
            where: { email : dto.email}
        })

        if(userExists){
            throw new ConflictException('Email already exists!')
        }

        const hashedpswd = await bcrypt.hash(dto.password, 10)

        const user = await this.prisma.user.create({
            data: {
                name: dto.name,
                email: dto.email,
                password: hashedpswd
            }
        })

        return this.signToken(user.id, user.email)

    }

    async signIn(dto: LoginDto){
        const user = await this.prisma.user.findUnique({
            where: { email : dto.email}
        })

        if(!user){
            throw new UnauthorizedException('Invalid Email or password.')
        }

        const pswrdMatch = await bcrypt.compare(dto.password , user.password)
        if(!pswrdMatch){
            throw new UnauthorizedException('Invalid Email or password.')

        }

        return this.signToken(user.id, user.email)

    }

    public async signToken(userId: string, email: string): Promise<{access_token: string}>{
    const payload = {
    sub: userId, 
    email
    }
    const token = await this.jwtService.signAsync(payload)
    return {access_token : token}
    }
}
